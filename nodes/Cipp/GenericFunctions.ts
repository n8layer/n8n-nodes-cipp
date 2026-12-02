import { NodeOperationError } from 'n8n-workflow';
import type {
	IDataObject,
	IExecuteSingleFunctions,
	IHttpRequestOptions,
	IN8nHttpFullResponse,
	INodeExecutionData,
} from 'n8n-workflow';

/**
 * Some CIPP endpoints serialise their body themselves and return it as a JSON string
 * (ListBrandingPresets, ListGeneratedReports, ListReportBuilderTemplates, ExecReportBuilderTemplate).
 * This turns such a response into proper items: one item per array element, or one item for an object.
 */
export async function parseJsonResponse(
	this: IExecuteSingleFunctions,
	items: INodeExecutionData[],
	response: IN8nHttpFullResponse,
): Promise<INodeExecutionData[]> {
	let body: unknown = response.body;

	if (Buffer.isBuffer(body)) {
		body = body.toString('utf8');
	}

	if (typeof body === 'string') {
		const trimmed = body.trim();
		if (trimmed === '') return [];
		try {
			body = JSON.parse(trimmed);
		} catch {
			return [{ json: { result: trimmed } }];
		}
	}

	if (Array.isArray(body)) {
		return body.map((entry) => ({
			json:
				entry !== null && typeof entry === 'object' && !Array.isArray(entry)
					? (entry as IDataObject)
					: ({ value: entry as string } as IDataObject),
		}));
	}

	if (body !== null && typeof body === 'object') {
		return [{ json: body as IDataObject }];
	}

	return items;
}

/**
 * Turns an application/pdf response (ExecGetReportBuilderPdf, ExecPreviewReportBuilderPdf) into a
 * binary property on the output item, named by the node's "Put Output File in Field" parameter.
 */
export async function pdfToBinary(
	this: IExecuteSingleFunctions,
	_items: INodeExecutionData[],
	response: IN8nHttpFullResponse,
): Promise<INodeExecutionData[]> {
	const binaryPropertyName =
		(this.getNodeParameter('binaryPropertyName', 'data') as string) || 'data';

	const raw = response.body as unknown;
	let buffer: Buffer;
	if (Buffer.isBuffer(raw)) {
		buffer = raw;
	} else if (raw instanceof ArrayBuffer) {
		buffer = Buffer.from(raw);
	} else if (ArrayBuffer.isView(raw)) {
		buffer = Buffer.from(raw.buffer, raw.byteOffset, raw.byteLength);
	} else if (typeof raw === 'string') {
		buffer = Buffer.from(raw, 'binary');
	} else {
		buffer = Buffer.from(JSON.stringify(raw ?? ''));
	}

	const headers = (response.headers ?? {}) as IDataObject;
	const disposition = String(headers['content-disposition'] ?? '');
	const match = disposition.match(/filename\*?=(?:UTF-8'')?"?([^";]+)"?/i);
	const reportId = (this.getNodeParameter('reportId', '') as string) || 'preview';
	const fileName = match ? decodeURIComponent(match[1]) : `Report_${reportId}.pdf`;

	const binaryData = await this.helpers.prepareBinaryData(buffer, fileName, 'application/pdf');

	return [
		{
			json: { fileName, mimeType: 'application/pdf', fileSize: buffer.length },
			binary: { [binaryPropertyName]: binaryData },
		},
	];
}

/**
 * AddUser reads defaultAttributes as { attributeName: { value } }. Accept the natural flat form
 * ({ "employeeId": "123" }) as well and convert it, so either shape works.
 */
export async function setDefaultAttributes(
	this: IExecuteSingleFunctions,
	requestOptions: IHttpRequestOptions,
): Promise<IHttpRequestOptions> {
	const raw = this.getNodeParameter('defaultAttributes', '{}') as string | IDataObject;

	let parsed: IDataObject;
	if (typeof raw === 'string') {
		const trimmed = raw.trim();
		if (trimmed === '') return requestOptions;
		try {
			parsed = JSON.parse(trimmed) as IDataObject;
		} catch {
			throw new NodeOperationError(this.getNode(), 'Default Attributes must be valid JSON');
		}
	} else {
		parsed = raw ?? {};
	}

	const entries = Object.entries(parsed).filter(
		([, value]) => value !== undefined && value !== null && value !== '',
	);
	if (entries.length === 0) return requestOptions;

	const normalized: IDataObject = {};
	for (const [key, value] of entries) {
		normalized[key] =
			typeof value === 'object' && !Array.isArray(value) && 'value' in (value as IDataObject)
				? (value as IDataObject)
				: { value };
	}

	requestOptions.body = {
		...((requestOptions.body as IDataObject) ?? {}),
		defaultAttributes: normalized,
	};
	return requestOptions;
}

/**
 * ExecGenerateReportBuilderReport answers 200 even when generation failed, with the error in the
 * Results text, and only mentions the new report's GUID inside that text. Raise failures as errors
 * and expose the GUID (and link, if any) as fields so the report can be fetched in the next step.
 */
export async function parseGenerateReportResponse(
	this: IExecuteSingleFunctions,
	items: INodeExecutionData[],
	response: IN8nHttpFullResponse,
): Promise<INodeExecutionData[]> {
	const parsed = await parseJsonResponse.call(this, items, response);
	return parsed.map((item) => {
		const results = item.json.Results;
		const text = typeof results === 'string' ? results : '';
		if (/^Error( generating report)?:?/i.test(text)) {
			throw new NodeOperationError(this.getNode(), text);
		}
		const guid = text.match(/GUID:\s*([0-9a-f-]{36})/i);
		const link = text.match(/View report:\s*(\S+)/i);
		return {
			...item,
			json: {
				...item.json,
				...(guid ? { reportGuid: guid[1] } : {}),
				...(link ? { reportUrl: link[1] } : {}),
			},
		};
	});
}
