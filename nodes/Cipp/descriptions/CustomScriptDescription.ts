import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, Array<string | boolean>> = {}) => ({
	show: {
		resource: ['customScript'],
		operation,
		...extra,
	},
});

const impactOptions = [
	{ name: 'Low', value: 'Low' },
	{ name: 'Medium', value: 'Medium' },
	{ name: 'High', value: 'High' },
];

const resultModeOptions = [
	{ name: 'Always Info', value: 'AlwaysInfo' },
	{ name: 'Always Investigate', value: 'AlwaysInvestigate' },
	{ name: 'Always Pass', value: 'AlwaysPass' },
	{
		name: 'Auto',
		value: 'Auto',
		description: 'Fail when the script returns rows, pass when it returns none',
	},
];

export const customScriptOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: {
				resource: ['customScript'],
			},
		},
		options: [
			{
				name: 'Change Setting',
				value: 'changeSetting',
				description: 'Enable or disable a script or its alerts, or change its result mode',
				action: 'Change custom script setting',
				routing: {
					request: {
						method: 'POST',
						url: '/AddCustomScript',
						body: {
							ScriptGuid: '={{ $parameter.scriptGuid }}',
							Action: '={{ $parameter.settingAction }}',
							ResultMode:
								'={{ $parameter.settingAction === "SetResultMode" ? $parameter.resultMode : undefined }}',
						},
					},
				},
			},
			{
				name: 'Delete',
				value: 'delete',
				description: 'Delete a script with all its versions and results',
				action: 'Delete custom script',
				routing: {
					request: {
						method: 'POST',
						url: '/RemoveCustomScript',
						body: {
							ScriptGuid: '={{ $parameter.scriptGuid }}',
						},
					},
				},
			},
			{
				name: 'Execute',
				value: 'execute',
				description: 'Run a script against a tenant and return its results',
				action: 'Execute custom script',
				routing: {
					request: {
						method: 'POST',
						url: '/ExecCustomScript',
						body: {
							ScriptGuid: '={{ $parameter.scriptGuid }}',
							TenantFilter: '={{ $parameter.tenantFilter }}',
							Parameters:
								'={{ typeof $parameter.scriptParameters === "string" ? JSON.parse($parameter.scriptParameters || "{}") : ($parameter.scriptParameters || {}) }}',
						},
					},
				},
			},
			{
				name: 'List',
				value: 'getMany',
				description: 'List scripts (latest version of each), or the versions of one script',
				action: 'List custom scripts',
				routing: {
					request: {
						method: 'GET',
						url: '/ListCustomScripts',
						qs: {
							ScriptGuid: '={{ $parameter.listScriptGuid || undefined }}',
							IncludeAllVersions:
								'={{ $parameter.listScriptGuid && $parameter.includeAllVersions ? true : undefined }}',
						},
					},
				},
			},
			{
				name: 'Restore Version',
				value: 'restoreVersion',
				description: 'Roll a script back to an earlier version (newer versions are deleted)',
				action: 'Restore custom script version',
				routing: {
					request: {
						method: 'POST',
						url: '/AddCustomScript',
						body: {
							ScriptGuid: '={{ $parameter.scriptGuid }}',
							RestoreToVersion: '={{ $parameter.restoreToVersion }}',
						},
					},
				},
			},
			{
				name: 'Save',
				value: 'save',
				description: 'Create a script, or save a new version of an existing one',
				action: 'Save custom script',
				routing: {
					request: {
						method: 'POST',
						url: '/AddCustomScript',
						body: {
							ScriptGuid: '={{ $parameter.saveScriptGuid || undefined }}',
							ScriptName: '={{ $parameter.scriptName }}',
							ScriptContent: '={{ $parameter.scriptContent || undefined }}',
							Pillar: '={{ $parameter.pillar }}',
							UserImpact: '={{ $parameter.userImpact }}',
							ImplementationEffort: '={{ $parameter.implementationEffort }}',
							Enabled: '={{ $parameter.enabled }}',
							ReturnType: '={{ $parameter.scriptFields.returnType || undefined }}',
							ResultMode: '={{ $parameter.scriptFields.resultMode || undefined }}',
							Description: '={{ $parameter.scriptFields.description || undefined }}',
							Category: '={{ $parameter.scriptFields.category || undefined }}',
							Risk: '={{ $parameter.scriptFields.risk || undefined }}',
							AlertOnFailure: '={{ $parameter.scriptFields.alertOnFailure }}',
							// Stored as a JSON string in table storage, which is the form CIPP reads back
							AlertStatuses:
								'={{ $parameter.scriptFields.alertStatuses && $parameter.scriptFields.alertStatuses.length ? JSON.stringify($parameter.scriptFields.alertStatuses) : undefined }}',
							MarkdownTemplate: '={{ $parameter.scriptFields.markdownTemplate || undefined }}',
							ResultSchema: '={{ $parameter.scriptFields.resultSchema || undefined }}',
						},
					},
				},
			},
		],
		default: 'getMany',
	},
];

export const customScriptFields: INodeProperties[] = [
	{
		displayName: 'Script GUID',
		name: 'scriptGuid',
		type: 'string',
		default: '',
		required: true,
		displayOptions: show(['changeSetting', 'delete', 'execute', 'restoreVersion']),
	},

	// ------------------------------------------------------------------
	//  getMany
	// ------------------------------------------------------------------
	{
		displayName: 'Script GUID',
		name: 'listScriptGuid',
		type: 'string',
		default: '',
		description: 'Return only this script. Leave empty to list every script.',
		displayOptions: show(['getMany']),
	},
	{
		displayName: 'Include All Versions',
		name: 'includeAllVersions',
		type: 'boolean',
		default: false,
		description: 'Whether to return every saved version of the script instead of only the latest',
		displayOptions: show(['getMany']),
	},

	// ------------------------------------------------------------------
	//  execute
	// ------------------------------------------------------------------
	{
		displayName: 'Tenant Filter',
		name: 'tenantFilter',
		type: 'string',
		default: '',
		required: true,
		placeholder: 'contoso.onmicrosoft.com',
		displayOptions: show(['execute']),
	},
	{
		displayName: 'Script Parameters',
		name: 'scriptParameters',
		type: 'json',
		default: '{}',
		description: 'Parameters to pass to the script, as a JSON object',
		displayOptions: show(['execute']),
	},

	// ------------------------------------------------------------------
	//  changeSetting
	// ------------------------------------------------------------------
	{
		displayName: 'Setting',
		name: 'settingAction',
		type: 'options',
		default: 'EnableScript',
		displayOptions: show(['changeSetting']),
		options: [
			{ name: 'Disable Alerts', value: 'DisableAlerts' },
			{ name: 'Disable Script', value: 'DisableScript' },
			{ name: 'Enable Alerts', value: 'EnableAlerts' },
			{ name: 'Enable Script', value: 'EnableScript' },
			{ name: 'Set Result Mode', value: 'SetResultMode' },
		],
	},
	{
		displayName: 'Result Mode',
		name: 'resultMode',
		type: 'options',
		default: 'Auto',
		options: resultModeOptions,
		displayOptions: show(['changeSetting'], { settingAction: ['SetResultMode'] }),
	},

	// ------------------------------------------------------------------
	//  restoreVersion
	// ------------------------------------------------------------------
	{
		displayName: 'Version',
		name: 'restoreToVersion',
		type: 'number',
		typeOptions: { minValue: 1 },
		default: 1,
		required: true,
		description: 'Version number to restore. All newer versions are deleted.',
		displayOptions: show(['restoreVersion']),
	},

	// ------------------------------------------------------------------
	//  save
	// ------------------------------------------------------------------
	{
		displayName: 'Script GUID',
		name: 'saveScriptGuid',
		type: 'string',
		default: '',
		description:
			'GUID of an existing script to save a new version of. Leave empty to create a new script.',
		displayOptions: show(['save']),
	},
	{
		displayName: 'Script Name',
		name: 'scriptName',
		type: 'string',
		default: '',
		required: true,
		description: 'Letters, numbers, spaces, hyphens and underscores only',
		displayOptions: show(['save']),
	},
	{
		displayName: 'Script Content',
		name: 'scriptContent',
		type: 'string',
		typeOptions: { rows: 10 },
		default: '',
		description:
			'The PowerShell script. Required for a new script; when saving a new version, leave empty to keep the current content.',
		displayOptions: show(['save']),
	},
	{
		displayName: 'Pillar',
		name: 'pillar',
		type: 'options',
		default: 'Identity',
		displayOptions: show(['save']),
		options: [
			{ name: 'Data', value: 'Data' },
			{ name: 'Devices', value: 'Devices' },
			{ name: 'Identity', value: 'Identity' },
		],
	},
	{
		displayName: 'User Impact',
		name: 'userImpact',
		type: 'options',
		default: 'Low',
		options: impactOptions,
		displayOptions: show(['save']),
	},
	{
		displayName: 'Implementation Effort',
		name: 'implementationEffort',
		type: 'options',
		default: 'Low',
		options: impactOptions,
		displayOptions: show(['save']),
	},
	{
		displayName: 'Enabled',
		name: 'enabled',
		type: 'boolean',
		default: true,
		description: 'Whether the script runs as part of the scheduled tests',
		displayOptions: show(['save']),
	},
	{
		displayName: 'Additional Fields',
		name: 'scriptFields',
		type: 'collection',
		placeholder: 'Add Field',
		default: {},
		displayOptions: show(['save']),
		options: [
			{
				displayName: 'Alert On Failure',
				name: 'alertOnFailure',
				type: 'boolean',
				default: false,
				description: 'Whether CIPP sends an alert for the result statuses below',
			},
			{
				displayName: 'Alert Statuses',
				name: 'alertStatuses',
				type: 'multiOptions',
				default: [],
				description: 'Which results trigger an alert. Defaults to Failed.',
				options: [
					{ name: 'All', value: 'All' },
					{ name: 'Failed', value: 'Failed' },
					{ name: 'Info', value: 'Info' },
					{ name: 'Investigate', value: 'Investigate' },
					{ name: 'Passed', value: 'Passed' },
				],
			},
			{
				displayName: 'Category',
				name: 'category',
				type: 'string',
				default: '',
			},
			{
				displayName: 'Description',
				name: 'description',
				type: 'string',
				typeOptions: { rows: 3 },
				default: '',
			},
			{
				displayName: 'Markdown Template',
				name: 'markdownTemplate',
				type: 'string',
				typeOptions: { rows: 5 },
				default: '',
				description: 'Template used to render the results when Return Type is Markdown',
			},
			{
				displayName: 'Result Mode',
				name: 'resultMode',
				type: 'options',
				default: 'Auto',
				options: resultModeOptions,
			},
			{
				displayName: 'Result Schema',
				name: 'resultSchema',
				type: 'string',
				typeOptions: { rows: 4 },
				default: '',
				description: 'Optional JSON schema describing the result rows',
			},
			{
				displayName: 'Return Type',
				name: 'returnType',
				type: 'options',
				default: 'JSON',
				options: [
					{ name: 'JSON', value: 'JSON' },
					{ name: 'Markdown', value: 'Markdown' },
				],
			},
			{
				displayName: 'Risk',
				name: 'risk',
				type: 'string',
				default: '',
				placeholder: 'Medium',
				description:
					'Risk level shown with the result, for example Low, Medium or High. Defaults to Medium.',
			},
		],
	},
];
