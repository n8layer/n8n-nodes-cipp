import type { INodeProperties } from 'n8n-workflow';

export const breachLookupOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: {
				resource: ['breachLookup'],
			},
		},
		options: [
			{
				name: 'Check Account or Domain',
				value: 'listAccountBreaches',
				description: 'Check an email address or domain against Have I Been Pwned',
				action: 'Check account or domain for breaches',
				routing: {
					request: {
						method: 'GET',
						url: '/ListBreachesAccount',
						qs: {
							account: '={{ $parameter.account }}',
						},
					},
				},
			},
			{
				name: 'List Tenant Breaches',
				value: 'listTenantBreaches',
				description: "Return CIPP's cached breach results for a tenant's users",
				action: 'List tenant breaches',
				routing: {
					request: {
						method: 'GET',
						url: '/ListBreachesTenant',
						qs: {
							tenantFilter: '={{ $parameter.tenantFilter }}',
						},
					},
				},
			},
			{
				name: 'Start Tenant Breach Search',
				value: 'searchTenant',
				description:
					'Queue a background breach search for a tenant. It can take up to 24 hours; read the results with List Tenant Breaches.',
				action: 'Start tenant breach search',
				routing: {
					request: {
						method: 'POST',
						url: '/ExecBreachSearch',
						body: {
							tenantFilter: '={{ $parameter.tenantFilter }}',
						},
					},
				},
			},
		],
		default: 'listTenantBreaches',
	},
];

export const breachLookupFields: INodeProperties[] = [
	{
		displayName: 'Account or Domain',
		name: 'account',
		type: 'string',
		default: '',
		required: true,
		placeholder: 'jane@contoso.com',
		description: 'An email address, or a domain to check every account in it',
		displayOptions: {
			show: {
				resource: ['breachLookup'],
				operation: ['listAccountBreaches'],
			},
		},
	},
	{
		displayName: 'Tenant Filter',
		name: 'tenantFilter',
		type: 'string',
		default: '',
		required: true,
		placeholder: 'contoso.onmicrosoft.com',
		description: 'Tenant domain. "AllTenants" is accepted when listing.',
		displayOptions: {
			show: {
				resource: ['breachLookup'],
				operation: ['listTenantBreaches', 'searchTenant'],
			},
		},
	},
];
