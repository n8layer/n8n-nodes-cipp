import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[], extra: Record<string, Array<string | boolean>> = {}) => ({
	show: {
		resource: ['github'],
		operation,
		...extra,
	},
});

const templateTypes = [
	'AppApprovalTemplate',
	'AppTemplate',
	'AssignmentFilterTemplate',
	'CATemplate',
	'ContactTemplate',
	'CustomTest',
	'DlpCompliancePolicyTemplate',
	'ExConnectorTemplate',
	'GroupTemplate',
	'IntuneReusableSettingTemplate',
	'IntuneTemplate',
	'JITAdminTemplate',
	'ReportBuilderTemplate',
	'RetentionCompliancePolicyTemplate',
	'SensitiveInfoTypeTemplate',
	'SensitivityLabelTemplate',
	'SharePointTemplate',
	'StandardsTemplate',
	'StandardsTemplateV2',
	'TransportTemplate',
	'UserDefaultTemplate',
].map((type) => ({ name: type, value: type }));

/**
 * ExecGitHubAction splats every body property except Action into a PowerShell function, so a
 * property the chosen action does not accept makes the call fail. Each value is only sent for
 * the actions that take it.
 */
const forActions = (actions: string[], expression: string) =>
	`={{ ${JSON.stringify(actions)}.includes($parameter.githubAction) ? (${expression}) : undefined }}`;

/** Same idea for ExecCommunityRepo: only send a value for the repository actions that use it */
const forRepoActions = (actions: string[], expression: string) =>
	`={{ ${JSON.stringify(actions)}.includes($parameter.repoAction) ? (${expression}) : undefined }}`;

const csvToArray = (param: string) =>
	`$parameter.${param} ? $parameter.${param}.split(",").map(e => e.trim()).filter(e => e !== "") : undefined`;

export const githubOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: {
				resource: ['github'],
			},
		},
		options: [
			{
				name: 'GitHub Action',
				value: 'githubAction',
				description:
					'Call GitHub through CIPP: search, read files, list branches or organisations, or create a repository',
				action: 'Run github action',
				routing: {
					request: {
						method: 'POST',
						url: '/ExecGitHubAction',
						body: {
							Action: '={{ $parameter.githubAction }}',
							SearchTerm: forActions(['Search'], csvToArray('searchTerm')),
							Type: forActions(
								['Search', 'CreateRepo'],
								'$parameter.githubAction === "Search" ? ($parameter.searchFields.type || undefined) : $parameter.repoOwnerType',
							),
							Repository: forActions(['Search'], csvToArray('searchFields.repository')),
							User: forActions(['Search'], '$parameter.searchFields.user || undefined'),
							Org: forActions(
								['Search', 'CreateRepo'],
								'$parameter.githubAction === "Search" ? ($parameter.searchFields.org || undefined) : ($parameter.repoOwnerType === "Org" ? $parameter.org : undefined)',
							),
							Path: forActions(
								['Search', 'GetFileContents'],
								'$parameter.githubAction === "Search" ? ($parameter.searchFields.path || undefined) : $parameter.filePath',
							),
							Language: forActions(['Search'], '$parameter.searchFields.language || undefined'),
							IncludeForks: forActions(['Search'], '$parameter.searchFields.includeForks'),
							FullName: forActions(
								['GetFileContents', 'GetBranches', 'GetFileTree'],
								'$parameter.fullName',
							),
							Branch: forActions(['GetFileContents', 'GetFileTree'], '$parameter.branch'),
							Name: forActions(['CreateRepo'], '$parameter.repoName'),
							Description: forActions(
								['CreateRepo'],
								'$parameter.repoFields.description || undefined',
							),
							Private: forActions(['CreateRepo'], '$parameter.repoFields.private'),
							License: forActions(['CreateRepo'], '$parameter.repoFields.license || undefined'),
						},
					},
				},
			},
			{
				name: 'List Community Repo Templates',
				value: 'listRepoTemplates',
				description:
					'List the templates in the community repositories, or read one template file when a path is given',
				action: 'List community repo templates',
				routing: {
					request: {
						method: 'GET',
						url: '/ListCommunityRepoTemplates',
						qs: {
							FullName: '={{ $parameter.templateRepo || undefined }}',
							Path: '={{ $parameter.templatePath || undefined }}',
							Branch:
								'={{ $parameter.templatePath ? ($parameter.templateBranch || undefined) : undefined }}',
						},
					},
				},
			},
			{
				name: 'List Community Repos',
				value: 'listRepos',
				description: 'List the community repositories added to CIPP',
				action: 'List community repos',
				routing: {
					request: {
						method: 'GET',
						url: '/ListCommunityRepos',
						qs: {
							WriteAccess: '={{ $parameter.writeAccessOnly ? true : undefined }}',
						},
					},
				},
			},
			{
				name: 'List Release Notes',
				value: 'listReleaseNotes',
				description: 'Get the release notes of CIPP itself',
				action: 'List CIPP release notes',
				routing: {
					request: {
						method: 'GET',
						url: '/ListGitHubReleaseNotes',
					},
				},
			},
			{
				name: 'Manage Community Repo',
				value: 'manageRepo',
				description: 'Add, update or remove a community repository, or upload and import templates',
				action: 'Manage a community repo',
				routing: {
					request: {
						method: 'POST',
						url: '/ExecCommunityRepo',
						body: {
							Action: '={{ $parameter.repoAction }}',
							Id: '={{ $parameter.repoId || undefined }}',
							FullName: '={{ $parameter.repoFullName || undefined }}',
							TemplateTypes: forRepoActions(
								['Add', 'SetTemplateTypes'],
								'$parameter.templateTypes && $parameter.templateTypes.length ? $parameter.templateTypes : ($parameter.repoAction === "SetTemplateTypes" ? [] : undefined)',
							),
							Branch: forRepoActions(
								['SetBranch', 'ImportTemplate', 'ImportScript'],
								'$parameter.repoBranch',
							),
							GUID: forRepoActions(
								['UploadTemplate', 'UploadBaseline', 'UploadScript'],
								'$parameter.itemGuid',
							),
							Message: forRepoActions(
								['UploadTemplate', 'UploadBaseline', 'UploadScript'],
								'$parameter.commitMessage || undefined',
							),
							Path: forRepoActions(['ImportTemplate', 'ImportScript'], '$parameter.repoPath'),
							Force: forRepoActions(['ImportTemplate'], '$parameter.force'),
						},
					},
				},
			},
		],
		default: 'listRepos',
	},
];

export const githubFields: INodeProperties[] = [
	// ------------------------------------------------------------------
	//  listRepos / listRepoTemplates
	// ------------------------------------------------------------------
	{
		displayName: 'Only Repos With Write Access',
		name: 'writeAccessOnly',
		type: 'boolean',
		default: false,
		description: 'Whether to return only repositories CIPP can push to',
		displayOptions: show(['listRepos']),
	},
	{
		displayName: 'Repository',
		name: 'templateRepo',
		type: 'string',
		default: '',
		placeholder: 'owner/repo',
		description: 'Only list templates from this repository. Required when reading a single file.',
		displayOptions: show(['listRepoTemplates']),
	},
	{
		displayName: 'File Path',
		name: 'templatePath',
		type: 'string',
		default: '',
		description: 'Path of one template file to return instead of the list',
		displayOptions: show(['listRepoTemplates']),
	},
	{
		displayName: 'Branch',
		name: 'templateBranch',
		type: 'string',
		default: '',
		placeholder: 'main',
		description: 'Branch to read the file from. Defaults to main.',
		displayOptions: show(['listRepoTemplates']),
	},

	// ------------------------------------------------------------------
	//  manageRepo
	// ------------------------------------------------------------------
	{
		displayName: 'Action',
		name: 'repoAction',
		type: 'options',
		default: 'Add',
		displayOptions: show(['manageRepo']),
		options: [
			{ name: 'Add Repository', value: 'Add' },
			{
				name: 'Delete Repository',
				value: 'Delete',
				description: 'Remove the repository from CIPP (not from GitHub)',
			},
			{
				name: 'Import Script',
				value: 'ImportScript',
				description: 'Import a custom script file from the repository',
			},
			{
				name: 'Import Template',
				value: 'ImportTemplate',
				description: 'Import a template file from the repository',
			},
			{ name: 'Set Template Types', value: 'SetTemplateTypes' },
			{ name: 'Set Upload Branch', value: 'SetBranch' },
			{
				name: 'Update Repository',
				value: 'Update',
				description: 'Refresh the repository details from GitHub',
			},
			{
				name: 'Upload Baseline',
				value: 'UploadBaseline',
				description: 'Push a baseline and its templates to the repository',
			},
			{
				name: 'Upload Script',
				value: 'UploadScript',
				description: 'Push a custom script to the repository',
			},
			{
				name: 'Upload Template',
				value: 'UploadTemplate',
				description: 'Push a CIPP template to the repository',
			},
		],
	},
	{
		displayName: 'Repository Full Name',
		name: 'repoFullName',
		type: 'string',
		default: '',
		placeholder: 'owner/repo',
		description: 'Repository as owner/name. Either this or Repository ID is needed.',
		displayOptions: show(['manageRepo']),
	},
	{
		displayName: 'Repository ID',
		name: 'repoId',
		type: 'string',
		default: '',
		description: 'Numeric GitHub repository ID. Required for Update Repository.',
		displayOptions: show(['manageRepo']),
	},
	{
		displayName: 'Template Types',
		name: 'templateTypes',
		type: 'multiOptions',
		default: [],
		description: 'Which kinds of template CIPP should read from this repository',
		options: templateTypes,
		displayOptions: show(['manageRepo'], { repoAction: ['Add', 'SetTemplateTypes'] }),
	},
	{
		displayName: 'Branch',
		name: 'repoBranch',
		type: 'string',
		default: 'main',
		required: true,
		displayOptions: show(['manageRepo'], {
			repoAction: ['SetBranch', 'ImportTemplate', 'ImportScript'],
		}),
	},
	{
		displayName: 'File Path',
		name: 'repoPath',
		type: 'string',
		default: '',
		required: true,
		description: 'Path of the file in the repository',
		displayOptions: show(['manageRepo'], { repoAction: ['ImportTemplate', 'ImportScript'] }),
	},
	{
		displayName: 'Overwrite Existing',
		name: 'force',
		type: 'boolean',
		default: false,
		description: 'Whether to overwrite a template that already exists in CIPP',
		displayOptions: show(['manageRepo'], { repoAction: ['ImportTemplate'] }),
	},
	{
		displayName: 'Item GUID',
		name: 'itemGuid',
		type: 'string',
		default: '',
		required: true,
		description: 'GUID of the template, baseline or custom script in CIPP to upload',
		displayOptions: show(['manageRepo'], {
			repoAction: ['UploadTemplate', 'UploadBaseline', 'UploadScript'],
		}),
	},
	{
		displayName: 'Commit Message',
		name: 'commitMessage',
		type: 'string',
		default: '',
		displayOptions: show(['manageRepo'], {
			repoAction: ['UploadTemplate', 'UploadBaseline', 'UploadScript'],
		}),
	},

	// ------------------------------------------------------------------
	//  githubAction
	// ------------------------------------------------------------------
	{
		displayName: 'Action',
		name: 'githubAction',
		type: 'options',
		default: 'Search',
		displayOptions: show(['githubAction']),
		options: [
			{ name: 'Create Repository', value: 'CreateRepo' },
			{ name: 'Get Branches', value: 'GetBranches' },
			{ name: 'Get File Contents', value: 'GetFileContents' },
			{
				name: 'Get File Tree',
				value: 'GetFileTree',
				description: 'List the JSON files in a branch',
			},
			{
				name: 'Get Organisations',
				value: 'GetOrgs',
				description: 'List the organisations the configured token can see',
			},
			{ name: 'Search', value: 'Search' },
		],
	},
	{
		displayName: 'Search Terms',
		name: 'searchTerm',
		type: 'string',
		default: '',
		required: true,
		description: 'Comma-separated search terms',
		displayOptions: show(['githubAction'], { githubAction: ['Search'] }),
	},
	{
		displayName: 'Search Options',
		name: 'searchFields',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['githubAction'], { githubAction: ['Search'] }),
		options: [
			{
				displayName: 'Include Forks',
				name: 'includeForks',
				type: 'boolean',
				default: false,
			},
			{
				displayName: 'Language',
				name: 'language',
				type: 'string',
				default: '',
				placeholder: 'json',
			},
			{
				displayName: 'Organisation',
				name: 'org',
				type: 'string',
				default: '',
			},
			{
				displayName: 'Path',
				name: 'path',
				type: 'string',
				default: '',
				description: 'Only search within this path',
			},
			{
				displayName: 'Repositories',
				name: 'repository',
				type: 'string',
				default: '',
				placeholder: 'owner/repo',
				description: 'Comma-separated repositories (owner/name) to search in',
			},
			{
				displayName: 'Type',
				name: 'type',
				type: 'options',
				default: 'code',
				options: [
					{ name: 'Code', value: 'code' },
					{ name: 'Commits', value: 'commits' },
					{ name: 'Issues', value: 'issues' },
					{ name: 'Labels', value: 'labels' },
					{ name: 'Repositories', value: 'repositories' },
					{ name: 'Topics', value: 'topics' },
					{ name: 'Users', value: 'users' },
				],
			},
			{
				displayName: 'User',
				name: 'user',
				type: 'string',
				default: '',
				description: 'Only search repositories owned by this user',
			},
		],
	},
	{
		displayName: 'Repository Full Name',
		name: 'fullName',
		type: 'string',
		default: '',
		required: true,
		placeholder: 'owner/repo',
		displayOptions: show(['githubAction'], {
			githubAction: ['GetFileContents', 'GetBranches', 'GetFileTree'],
		}),
	},
	{
		displayName: 'Branch',
		name: 'branch',
		type: 'string',
		default: 'main',
		required: true,
		displayOptions: show(['githubAction'], { githubAction: ['GetFileContents', 'GetFileTree'] }),
	},
	{
		displayName: 'File Path',
		name: 'filePath',
		type: 'string',
		default: '',
		required: true,
		displayOptions: show(['githubAction'], { githubAction: ['GetFileContents'] }),
	},
	{
		displayName: 'Repository Name',
		name: 'repoName',
		type: 'string',
		default: '',
		required: true,
		displayOptions: show(['githubAction'], { githubAction: ['CreateRepo'] }),
	},
	{
		displayName: 'Owner Type',
		name: 'repoOwnerType',
		type: 'options',
		default: 'User',
		description: 'Create the repository under the token owner or under an organisation',
		displayOptions: show(['githubAction'], { githubAction: ['CreateRepo'] }),
		options: [
			{ name: 'Organisation', value: 'Org' },
			{ name: 'User', value: 'User' },
		],
	},
	{
		displayName: 'Organisation',
		name: 'org',
		type: 'string',
		default: '',
		required: true,
		displayOptions: show(['githubAction'], {
			githubAction: ['CreateRepo'],
			repoOwnerType: ['Org'],
		}),
	},
	{
		displayName: 'Additional Fields',
		name: 'repoFields',
		type: 'collection',
		placeholder: 'Add Field',
		default: {},
		displayOptions: show(['githubAction'], { githubAction: ['CreateRepo'] }),
		options: [
			{
				displayName: 'Description',
				name: 'description',
				type: 'string',
				default: '',
			},
			{
				displayName: 'License',
				name: 'license',
				type: 'string',
				default: 'agpl-3.0',
				description: 'GitHub license keyword, e.g. agpl-3.0 or mit',
			},
			{
				displayName: 'Private',
				name: 'private',
				type: 'boolean',
				default: false,
			},
		],
	},
];
