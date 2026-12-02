import type { INodeProperties } from 'n8n-workflow';

export const licenseOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: {
				resource: ['license'],
			},
		},
		options: [
			{
				name: 'Create Or Update Excluded Licenses',
				value: 'createOrUpdateExcludedLicenses',
				description: 'Add, change or remove an entry in the excluded licenses list',
				action: 'Create or update excluded licenses',
				routing: {
					request: {
						method: 'POST',
						url: '/ExecExcludeLicenses',
						body: {
							Action: '={{ $parameter.excludeAction }}',
							GUID: '={{ $parameter.excludeAction === "RestoreDefaults" ? undefined : $parameter.guid }}',
							SKUName:
								'={{ $parameter.excludeAction === "RestoreDefaults" ? undefined : ($parameter.skuname || undefined) }}',
							ShowInDropdown:
								'={{ $parameter.excludeAction === "SetShowInDropdown" ? $parameter.showInDropdown : undefined }}',
							FullReset:
								'={{ $parameter.excludeAction === "RestoreDefaults" ? $parameter.fullReset : undefined }}',
						},
					},
				},
			},
			{
				name: 'List Licenses',
				value: 'getMany',
				action: 'List licenses',
				routing: {
					request: {
						method: 'GET',
						url: '/ListLicenses',
						qs: {
							tenantFilter: '={{ $parameter.tenantFilter }}',
							IncludeExcluded: '={{ $parameter.includeExcluded ? true : undefined }}',
						},
					},
				},
			},
		],
		default: 'getMany',
	},
];

export const licenseFields: INodeProperties[] = [
	{
		displayName: 'Tenant Filter',
		name: 'tenantFilter',
		type: 'string',
		default: '',
		required: true,
		placeholder: 'contoso.onmicrosoft.com',
		description: 'Tenant domain or ID, or "AllTenants"',
		displayOptions: {
			show: {
				resource: ['license'],
				operation: ['getMany'],
			},
		},
	},
	{
		displayName: 'Include Excluded',
		name: 'includeExcluded',
		type: 'boolean',
		default: false,
		description: 'Whether to also return licenses that are on the excluded licenses list',
		displayOptions: {
			show: {
				resource: ['license'],
				operation: ['getMany'],
			},
		},
	},
	{
		displayName: 'Action',
		name: 'excludeAction',
		type: 'options',
		default: 'AddExclusion',
		displayOptions: {
			show: {
				resource: ['license'],
				operation: ['createOrUpdateExcludedLicenses'],
			},
		},
		options: [
			{
				name: 'Add Exclusion',
				value: 'AddExclusion',
				description: 'Exclude the license everywhere in CIPP',
			},
			{
				name: 'Alert Only',
				value: 'AlertOnly',
				description: 'Exclude the license from alerts only',
			},
			{
				name: 'Remove Exclusion',
				value: 'RemoveExclusion',
				description: 'Take the license off the excluded list',
			},
			{
				name: 'Restore Defaults',
				value: 'RestoreDefaults',
				description: 'Reset the excluded licenses list to the CIPP defaults',
			},
			{
				name: 'Set Show In Dropdown',
				value: 'SetShowInDropdown',
				description: 'Choose whether an excluded license still appears in license dropdowns',
			},
		],
	},
	{
		displayName: 'License GUID',
		name: 'guid',
		type: 'string',
		default: '',
		required: true,
		description: 'The SKU ID (GUID) of the license',
		displayOptions: {
			show: {
				resource: ['license'],
				operation: ['createOrUpdateExcludedLicenses'],
				excludeAction: ['AddExclusion', 'AlertOnly', 'RemoveExclusion', 'SetShowInDropdown'],
			},
		},
	},
	{
		displayName: 'SKU Name',
		name: 'skuname',
		type: 'string',
		default: '',
		description: 'Display name of the license, used in CIPP messages and logs',
		displayOptions: {
			show: {
				resource: ['license'],
				operation: ['createOrUpdateExcludedLicenses'],
				excludeAction: ['AddExclusion', 'AlertOnly', 'RemoveExclusion', 'SetShowInDropdown'],
			},
		},
	},
	{
		displayName: 'Show In Dropdown',
		name: 'showInDropdown',
		type: 'boolean',
		default: true,
		description: 'Whether the excluded license should still be shown in license dropdowns',
		displayOptions: {
			show: {
				resource: ['license'],
				operation: ['createOrUpdateExcludedLicenses'],
				excludeAction: ['SetShowInDropdown'],
			},
		},
	},
	{
		displayName: 'Full Reset',
		name: 'fullReset',
		type: 'boolean',
		default: false,
		description: 'Whether to remove custom exclusions too, instead of only re-adding the defaults',
		displayOptions: {
			show: {
				resource: ['license'],
				operation: ['createOrUpdateExcludedLicenses'],
				excludeAction: ['RestoreDefaults'],
			},
		},
	},
];
