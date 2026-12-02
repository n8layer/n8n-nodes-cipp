import type { INodeProperties } from 'n8n-workflow';

export const tenantOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: {
				resource: ['tenant'],
			},
		},
		options: [
			{
				name: 'Edit Tenant',
				value: 'updateTenant',
				action: 'Edit tenant',
				routing: {
					request: {
						method: 'POST',
						url: '/EditTenant',
						body: {
							customerId: '={{ $parameter.customerId }}',
							tenantAlias: '={{ $parameter.tenantAlias || undefined }}',
							// CIPP expects [{ groupId }]; an empty field leaves group membership unchanged
							tenantGroups:
								'={{ $parameter.tenantGroups ? $parameter.tenantGroups.split(",").map(g => g.trim()).filter(g => g !== "").map(g => ({ groupId: g })) : undefined }}',
						},
					},
				},
			},
			{
				name: 'Get Tenant',
				value: 'getTenant',
				action: 'Get tenant',
				routing: {
					request: {
						method: 'GET',
						url: '/ListTenantDetails',
						qs: {
							tenantFilter: '={{ $parameter.tenantFilter }}',
						},
					},
				},
			},
			{
				name: 'List Shared Mailbox Statistics',
				value: 'getSharedMailboxStatistics',
				action: 'List shared mailbox statistics',
				routing: {
					request: {
						method: 'GET',
						url: '/ListSharedMailboxStatistics',
						qs: {
							tenantFilter: '={{ $parameter.tenantFilter }}',
						},
					},
				},
			},
			{
				name: 'List Tenants',
				value: 'getMany',
				action: 'List tenants',
				routing: {
					request: {
						method: 'GET',
						url: '/ListTenants',
						qs: {
							AllTenantSelector:
								'={{ $parameter.listOptions.allTenantSelector ? true : undefined }}',
							IncludeTenantDefaults:
								'={{ $parameter.listOptions.includeTenantDefaults ? true : undefined }}',
							Search: '={{ $parameter.listOptions.search || undefined }}',
						},
					},
				},
			},
		],
		default: 'getMany',
	},
];

export const tenantFields: INodeProperties[] = [
	{
		displayName: 'Tenant Filter',
		name: 'tenantFilter',
		type: 'string',
		required: true,
		placeholder: 'contoso.onmicrosoft.com',
		displayOptions: {
			show: {
				resource: ['tenant'],
				operation: ['getTenant', 'getSharedMailboxStatistics'],
			},
		},
		default: '',
		description: 'Tenant domain or ID',
	},
	{
		displayName: 'Customer ID',
		name: 'customerId',
		type: 'string',
		required: true,
		placeholder: 'xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx',
		displayOptions: {
			show: {
				resource: ['tenant'],
				operation: ['updateTenant'],
			},
		},
		default: '',
		description: 'The customer ID (tenant GUID) of the tenant to update',
	},
	{
		displayName: 'Tenant Alias',
		name: 'tenantAlias',
		type: 'string',
		displayOptions: {
			show: {
				resource: ['tenant'],
				operation: ['updateTenant'],
			},
		},
		default: '',
		description: 'Display alias for the tenant in CIPP. Leave empty to keep the current alias.',
	},
	{
		displayName: 'Tenant Group IDs',
		name: 'tenantGroups',
		type: 'string',
		displayOptions: {
			show: {
				resource: ['tenant'],
				operation: ['updateTenant'],
			},
		},
		default: '',
		description:
			'Comma-separated IDs of the static tenant groups this tenant should belong to. The tenant is removed from static groups not listed. Leave empty to keep group membership unchanged.',
	},
	{
		displayName: 'Options',
		name: 'listOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: {
			show: {
				resource: ['tenant'],
				operation: ['getMany'],
			},
		},
		options: [
			{
				displayName: 'Include "All Tenants" Entry',
				name: 'allTenantSelector',
				type: 'boolean',
				default: false,
				description: 'Whether to add the "AllTenants" pseudo-tenant to the list',
			},
			{
				displayName: 'Include Tenant Defaults',
				name: 'includeTenantDefaults',
				type: 'boolean',
				default: false,
				description:
					"Whether to include each tenant's default settings (such as offboarding defaults)",
			},
			{
				displayName: 'Search',
				name: 'search',
				type: 'string',
				default: '',
				description: 'Only return tenants whose name or domain matches this text',
			},
		],
	},
];
