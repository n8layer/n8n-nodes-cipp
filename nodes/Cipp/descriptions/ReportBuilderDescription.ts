import type { INodeProperties } from 'n8n-workflow';

import { parseGenerateReportResponse, parseJsonResponse, pdfToBinary } from '../GenericFunctions';

const show = (operation: string[], extra: Record<string, Array<string | boolean>> = {}) => ({
	show: {
		resource: ['reportBuilder'],
		operation,
		...extra,
	},
});

/** Expression body that reads a JSON parameter given either as a string or as an already-parsed value */
const jsonValue = (param: string) =>
	`(typeof $parameter.${param} === "string" ? ($parameter.${param}.trim() ? JSON.parse($parameter.${param}) : undefined) : ($parameter.${param} || undefined))`;

const jsonParam = (param: string) => `={{ ${jsonValue(param)} }}`;

const blocksIfChosen = `={{ $parameter.reportSource === "blocks" ? ${jsonValue('blocks')} : undefined }}`;

export const reportBuilderOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: {
				resource: ['reportBuilder'],
			},
		},
		options: [
			{
				name: 'Delete Report',
				value: 'deleteReport',
				description: 'Delete a generated report and its PDF',
				action: 'Delete a generated report',
				routing: {
					request: {
						method: 'POST',
						url: '/ExecGenerateReportBuilderReport',
						body: {
							Action: 'delete',
							ReportGUID: '={{ $parameter.reportId }}',
						},
					},
					output: {
						postReceive: [parseJsonResponse],
					},
				},
			},
			{
				name: 'Delete Template',
				value: 'deleteTemplate',
				action: 'Delete a report template',
				routing: {
					request: {
						method: 'POST',
						url: '/ExecReportBuilderTemplate',
						body: {
							Action: 'delete',
							GUID: '={{ $parameter.templateGuid }}',
						},
					},
					output: {
						postReceive: [parseJsonResponse],
					},
				},
			},
			{
				name: 'Generate Report',
				value: 'generateReport',
				description:
					'Generate and store a report for a tenant from a saved template or from blocks',
				action: 'Generate a report',
				routing: {
					request: {
						method: 'POST',
						url: '/ExecGenerateReportBuilderReport',
						body: {
							TenantFilter: '={{ $parameter.tenantFilter }}',
							TemplateGUID:
								'={{ $parameter.reportSource === "template" ? $parameter.templateGuid : undefined }}',
							TemplateName: '={{ $parameter.templateName || undefined }}',
							Blocks: blocksIfChosen,
						},
					},
					output: {
						postReceive: [parseGenerateReportResponse],
					},
				},
			},
			{
				name: 'Get Report PDF',
				value: 'getReportPdf',
				description: 'Download the PDF of a generated report as a binary file',
				action: 'Get a report PDF',
				routing: {
					request: {
						method: 'GET',
						url: '/ExecGetReportBuilderPdf',
						qs: {
							id: '={{ $parameter.reportId }}',
						},
						headers: {
							Accept: 'application/pdf',
						},
						encoding: 'arraybuffer',
						json: false,
					},
					output: {
						postReceive: [pdfToBinary],
					},
				},
			},
			{
				name: 'List Branding Presets',
				value: 'listBrandingPresets',
				action: 'List branding presets',
				routing: {
					request: {
						method: 'GET',
						url: '/ListBrandingPresets',
						qs: {
							includeImages: '={{ $parameter.includeImages ? true : undefined }}',
						},
					},
					output: {
						postReceive: [parseJsonResponse],
					},
				},
			},
			{
				name: 'List Reports',
				value: 'listReports',
				description: 'List generated reports, or get one report with its content',
				action: 'List generated reports',
				routing: {
					request: {
						method: 'GET',
						url: '/ListGeneratedReports',
						qs: {
							TenantFilter: '={{ $parameter.reportFilters.tenantFilter || undefined }}',
							ReportGUID: '={{ $parameter.reportFilters.reportId || undefined }}',
						},
					},
					output: {
						postReceive: [parseJsonResponse],
					},
				},
			},
			{
				name: 'List Templates',
				value: 'listTemplates',
				action: 'List report templates',
				routing: {
					request: {
						method: 'GET',
						url: '/ListReportBuilderTemplates',
					},
					output: {
						postReceive: [parseJsonResponse],
					},
				},
			},
			{
				name: 'Preview PDF',
				value: 'previewPdf',
				description: 'Render a PDF for a tenant without saving a report',
				action: 'Preview a report PDF',
				routing: {
					request: {
						method: 'POST',
						url: '/ExecPreviewReportBuilderPdf',
						body: {
							TenantFilter: '={{ $parameter.tenantFilter }}',
							TemplateGUID:
								'={{ $parameter.reportSource === "template" ? $parameter.templateGuid : undefined }}',
							TemplateName: '={{ $parameter.templateName || undefined }}',
							Blocks: blocksIfChosen,
							Settings: jsonParam('reportSettings'),
						},
						headers: {
							Accept: 'application/pdf',
						},
						encoding: 'arraybuffer',
						json: false,
					},
					output: {
						postReceive: [pdfToBinary],
					},
				},
			},
			{
				name: 'Save Template',
				value: 'saveTemplate',
				description: 'Create a report template, or overwrite one when a GUID is given',
				action: 'Save a report template',
				routing: {
					request: {
						method: 'POST',
						url: '/ExecReportBuilderTemplate',
						body: {
							Action: 'save',
							GUID: '={{ $parameter.saveTemplateGuid || undefined }}',
							Name: '={{ $parameter.templateName }}',
							Blocks: jsonParam('blocks'),
							Settings: jsonParam('reportSettings'),
						},
					},
					output: {
						postReceive: [parseJsonResponse],
					},
				},
			},
		],
		default: 'listReports',
	},
];

export const reportBuilderFields: INodeProperties[] = [
	{
		displayName: 'Tenant Filter',
		name: 'tenantFilter',
		type: 'string',
		default: '',
		required: true,
		placeholder: 'contoso.onmicrosoft.com',
		displayOptions: show(['generateReport', 'previewPdf']),
	},
	{
		displayName: 'Report Content',
		name: 'reportSource',
		type: 'options',
		default: 'template',
		displayOptions: show(['generateReport', 'previewPdf']),
		options: [
			{ name: 'From Saved Template', value: 'template' },
			{ name: 'From Blocks (JSON)', value: 'blocks' },
		],
	},
	{
		displayName: 'Template GUID',
		name: 'templateGuid',
		type: 'string',
		default: '',
		required: true,
		displayOptions: show(['generateReport', 'previewPdf'], { reportSource: ['template'] }),
	},
	{
		displayName: 'Template GUID',
		name: 'templateGuid',
		type: 'string',
		default: '',
		required: true,
		displayOptions: show(['deleteTemplate']),
	},
	{
		displayName: 'Template GUID',
		name: 'saveTemplateGuid',
		type: 'string',
		default: '',
		description: 'GUID of an existing template to overwrite. Leave empty to create a new template.',
		displayOptions: show(['saveTemplate']),
	},
	{
		displayName: 'Template Name',
		name: 'templateName',
		type: 'string',
		default: '',
		required: true,
		displayOptions: show(['saveTemplate']),
	},
	{
		displayName: 'Report Name',
		name: 'templateName',
		type: 'string',
		default: '',
		description: 'Name shown on the report. Defaults to the template name.',
		displayOptions: show(['generateReport', 'previewPdf']),
	},
	{
		displayName: 'Blocks',
		name: 'blocks',
		type: 'json',
		default: '[]',
		required: true,
		description:
			'The report blocks as a JSON array, in the format the CIPP report builder uses (see List Templates for examples)',
		displayOptions: show(['generateReport', 'previewPdf'], { reportSource: ['blocks'] }),
	},
	{
		displayName: 'Blocks',
		name: 'blocks',
		type: 'json',
		default: '[]',
		required: true,
		description:
			'The report blocks as a JSON array, in the format the CIPP report builder uses (see List Templates for examples)',
		displayOptions: show(['saveTemplate']),
	},
	{
		displayName: 'Settings',
		name: 'reportSettings',
		type: 'json',
		default: '{}',
		description:
			'Optional report settings as JSON, e.g. { "size": "A4", "orientation": "portrait", "brandingPresetId": "..." }',
		displayOptions: show(['saveTemplate', 'previewPdf']),
	},
	{
		displayName: 'Report GUID',
		name: 'reportId',
		type: 'string',
		default: '',
		required: true,
		description: 'GUID of the generated report (the reportGuid field from Generate Report)',
		displayOptions: show(['getReportPdf', 'deleteReport']),
	},
	{
		displayName: 'Put Output File in Field',
		name: 'binaryPropertyName',
		type: 'string',
		default: 'data',
		required: true,
		hint: 'The name of the output binary field to put the PDF in',
		displayOptions: show(['getReportPdf', 'previewPdf']),
	},
	{
		displayName: 'Filters',
		name: 'reportFilters',
		type: 'collection',
		placeholder: 'Add Filter',
		default: {},
		displayOptions: show(['listReports']),
		options: [
			{
				displayName: 'Report GUID',
				name: 'reportId',
				type: 'string',
				default: '',
				description: 'Return only this report, including its blocks and settings',
			},
			{
				displayName: 'Tenant Filter',
				name: 'tenantFilter',
				type: 'string',
				default: '',
				description: 'Only reports for this tenant domain, or "AllTenants"',
			},
		],
	},
	{
		displayName: 'Include Images',
		name: 'includeImages',
		type: 'boolean',
		default: false,
		description: 'Whether to include logo and cover image data (can be large)',
		displayOptions: show(['listBrandingPresets']),
	},
];
