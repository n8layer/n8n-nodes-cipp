import type { INodeProperties } from 'n8n-workflow';

/**
 * Builds the expression for a CIPP "picker" list ([{ value, label, addedFields }]) from a
 * comma-separated parameter. Entries containing "@" can optionally be sent as a UPN only,
 * which makes CIPP resolve the object ID itself.
 */
const pickerList = (param: string, upnLookup = false) =>
	`={{ $parameter.${param} ? $parameter.${param}.split(",").map(e => e.trim()).filter(e => e !== "").map(e => ${
		upnLookup
			? '(e.includes("@") ? { label: e, addedFields: { userPrincipalName: e } } : { value: e, label: e, addedFields: {} })'
			: '({ value: e, label: e, addedFields: e.includes("@") ? { userPrincipalName: e } : {} })'
	}) : undefined }}`;

const tenantList =
	'={{ $parameter.tenantid.includes(",") ? $parameter.tenantid.split(",").map(e => e.trim()).filter(e => e !== "") : $parameter.tenantid.trim() }}';

export const groupOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: {
				resource: ['group'],
			},
		},
		options: [
			{
				name: 'Create Or Add Group',
				value: 'createOrAddGroup',
				description: 'Create a group in one or more tenants',
				action: 'Create or add group',
				routing: {
					request: {
						method: 'POST',
						url: '/AddGroup',
						body: {
							tenantFilter: tenantList,
							displayName: '={{ $parameter.displayName }}',
							groupType: '={{ $parameter.groupType }}',
							username: '={{ $parameter.username || undefined }}',
							description: '={{ $parameter.groupFields.description || undefined }}',
							primDomain:
								'={{ $parameter.groupFields.primDomain ? { value: $parameter.groupFields.primDomain, label: $parameter.groupFields.primDomain } : undefined }}',
							owners: pickerList('groupFields.owners'),
							members: pickerList('groupFields.members'),
							membershipRules: '={{ $parameter.membershipRules || undefined }}',
							allowExternal: '={{ $parameter.groupFields.allowExternal }}',
							subscribeMembers: '={{ $parameter.groupFields.subscribeMembers }}',
							hideFromGAL: '={{ $parameter.groupFields.hideFromGAL }}',
						},
					},
				},
			},
			{
				name: 'Edit Group',
				value: 'editGroup',
				description: 'Change group settings, members or owners',
				action: 'Edit group',
				routing: {
					request: {
						method: 'POST',
						url: '/EditGroup',
						body: {
							tenantFilter: '={{ $parameter.tenantId }}',
							tenantId: '={{ $parameter.tenantId }}',
							groupId: '={{ $parameter.groupId }}',
							AddMember: pickerList('AddMember', true),
							RemoveMember: pickerList('RemoveMember'),
							AddOwner: pickerList('AddOwner'),
							RemoveOwner: pickerList('RemoveOwner'),
							displayName: '={{ $parameter.updateFields.displayName || undefined }}',
							description: '={{ $parameter.updateFields.description || undefined }}',
							mailNickname: '={{ $parameter.updateFields.mailNickname || undefined }}',
							membershipRules: '={{ $parameter.updateFields.membershipRules || undefined }}',
							allowExternal: '={{ $parameter.updateFields.allowExternal }}',
							sendCopies: '={{ $parameter.updateFields.sendCopies }}',
							hideFromOutlookClients: '={{ $parameter.updateFields.hideFromOutlookClients }}',
							visibility: '={{ $parameter.updateFields.visibility || undefined }}',
						},
					},
				},
			},
			{
				name: 'List Groups',
				value: 'getMany',
				description: 'List groups, or the members or owners of one group',
				action: 'List groups',
				routing: {
					request: {
						method: 'GET',
						url: '/ListGroups',
						qs: {
							tenantFilter: '={{ $parameter.tenantfilter }}',
							groupID: '={{ $parameter.groupId || undefined }}',
							members: '={{ $parameter.members ? true : undefined }}',
							owners: '={{ $parameter.owners ? true : undefined }}',
							expandMembers: '={{ $parameter.listOptions.expandMembers ? true : undefined }}',
							expandOwners: '={{ $parameter.listOptions.expandOwners ? true : undefined }}',
							UseReportDB: '={{ $parameter.listOptions.useReportDB ? true : undefined }}',
						},
					},
				},
			},
		],
		default: 'getMany',
	},
];

export const groupFields: INodeProperties[] = [
	// ----------------------------------------
	//             group: getMany
	// ----------------------------------------
	{
		displayName: 'Tenant Filter',
		name: 'tenantfilter',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'contoso.onmicrosoft.com',
		description: 'Tenant domain or ID',
		displayOptions: {
			show: {
				resource: ['group'],
				operation: ['getMany'],
			},
		},
	},
	{
		displayName: 'Group ID',
		name: 'groupId',
		type: 'string',
		default: '',
		description: 'Object ID of a single group. Required when returning members or owners.',
		displayOptions: {
			show: {
				resource: ['group'],
				operation: ['getMany'],
			},
		},
	},
	{
		displayName: 'Return Members',
		name: 'members',
		type: 'boolean',
		default: false,
		description:
			'Whether to return the members of the group given in Group ID instead of the group list',
		displayOptions: {
			show: {
				resource: ['group'],
				operation: ['getMany'],
			},
		},
	},
	{
		displayName: 'Return Owners',
		name: 'owners',
		type: 'boolean',
		default: false,
		description:
			'Whether to return the owners of the group given in Group ID instead of the group list',
		displayOptions: {
			show: {
				resource: ['group'],
				operation: ['getMany'],
			},
		},
	},
	{
		displayName: 'Options',
		name: 'listOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: {
			show: {
				resource: ['group'],
				operation: ['getMany'],
			},
		},
		options: [
			{
				displayName: 'Expand Members',
				name: 'expandMembers',
				type: 'boolean',
				default: false,
				description: "Whether to include each group's members in the list",
			},
			{
				displayName: 'Expand Owners',
				name: 'expandOwners',
				type: 'boolean',
				default: false,
				description:
					"Whether to include each group's owners in the list (ignored when Expand Members is on)",
			},
			{
				displayName: 'Use Report Database',
				name: 'useReportDB',
				type: 'boolean',
				default: false,
				description:
					"Whether to read from CIPP's cached reporting database, which is much faster but may be out of date",
			},
		],
	},

	// ----------------------------------------
	//          group: createOrAddGroup
	// ----------------------------------------
	{
		displayName: 'Tenant Filter',
		name: 'tenantid',
		type: 'string',
		default: '',
		required: true,
		placeholder: 'contoso.onmicrosoft.com',
		description:
			'Tenant domain to create the group in. Separate several tenants with commas, or use "AllTenants".',
		displayOptions: {
			show: {
				resource: ['group'],
				operation: ['createOrAddGroup'],
			},
		},
	},
	{
		displayName: 'Display Name',
		name: 'displayName',
		type: 'string',
		default: '',
		required: true,
		displayOptions: {
			show: {
				resource: ['group'],
				operation: ['createOrAddGroup'],
			},
		},
	},
	{
		displayName: 'Group Type',
		name: 'groupType',
		type: 'options',
		default: 'generic',
		displayOptions: {
			show: {
				resource: ['group'],
				operation: ['createOrAddGroup'],
			},
		},
		options: [
			{
				name: 'Azure Role Group',
				value: 'azurerole',
				description: 'Security group that can be assigned to admin roles',
			},
			{ name: 'Distribution List', value: 'distribution' },
			{ name: 'Dynamic Distribution List', value: 'dynamicDistribution' },
			{ name: 'Dynamic Security Group', value: 'dynamic' },
			{ name: 'Mail-Enabled Security Group', value: 'security' },
			{ name: 'Microsoft 365 Group', value: 'm365' },
			{ name: 'Security Group', value: 'generic' },
		],
	},
	{
		displayName: 'Username',
		name: 'username',
		type: 'string',
		default: '',
		description:
			'Mail nickname / the part of the email address before the @. Required for mail-enabled group types.',
		displayOptions: {
			show: {
				resource: ['group'],
				operation: ['createOrAddGroup'],
			},
		},
	},
	{
		displayName: 'Membership Rule',
		name: 'membershipRules',
		type: 'string',
		default: '',
		required: true,
		placeholder: '(user.department -eq "Sales")',
		description: 'Dynamic membership rule',
		displayOptions: {
			show: {
				resource: ['group'],
				operation: ['createOrAddGroup'],
				groupType: ['dynamic', 'dynamicDistribution'],
			},
		},
	},
	{
		displayName: 'Additional Fields',
		name: 'groupFields',
		type: 'collection',
		placeholder: 'Add Field',
		default: {},
		displayOptions: {
			show: {
				resource: ['group'],
				operation: ['createOrAddGroup'],
			},
		},
		options: [
			{
				displayName: 'Allow External Senders',
				name: 'allowExternal',
				type: 'boolean',
				default: false,
				description: 'Whether people outside the organisation can email the group',
			},
			{
				displayName: 'Description',
				name: 'description',
				type: 'string',
				default: '',
			},
			{
				displayName: 'Hide From GAL',
				name: 'hideFromGAL',
				type: 'boolean',
				default: false,
				description: 'Whether to hide the group from the Global Address List',
			},
			{
				displayName: 'Members',
				name: 'members',
				type: 'string',
				default: '',
				description: 'Comma-separated object IDs of the users to add as members',
			},
			{
				displayName: 'Owners',
				name: 'owners',
				type: 'string',
				default: '',
				description: 'Comma-separated object IDs of the users to add as owners',
			},
			{
				displayName: 'Primary Domain',
				name: 'primDomain',
				type: 'string',
				default: '',
				placeholder: 'contoso.com',
				description: 'Domain for the group email address. Defaults to the tenant domain.',
			},
			{
				displayName: 'Subscribe Members',
				name: 'subscribeMembers',
				type: 'boolean',
				default: false,
				description:
					'Whether members of a Microsoft 365 group get group conversations in their inbox',
			},
		],
	},

	// ----------------------------------------
	//              group: editGroup
	// ----------------------------------------
	{
		displayName: 'Tenant Filter',
		name: 'tenantId',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'contoso.onmicrosoft.com',
		description: 'Tenant domain or ID',
		displayOptions: {
			show: {
				resource: ['group'],
				operation: ['editGroup'],
			},
		},
	},
	{
		displayName: 'Group ID',
		name: 'groupId',
		type: 'string',
		required: true,
		default: '',
		description: 'Object ID of the group',
		displayOptions: {
			show: {
				resource: ['group'],
				operation: ['editGroup'],
			},
		},
	},
	{
		displayName: 'Add Members',
		name: 'AddMember',
		description: 'Comma-separated object IDs or UPNs of the users to add',
		type: 'string',
		default: '',
		displayOptions: {
			show: {
				resource: ['group'],
				operation: ['editGroup'],
			},
		},
	},
	{
		displayName: 'Remove Members',
		name: 'RemoveMember',
		description:
			'Comma-separated object IDs of the users to remove. Distribution lists and mail-enabled security groups also accept email addresses.',
		type: 'string',
		default: '',
		displayOptions: {
			show: {
				resource: ['group'],
				operation: ['editGroup'],
			},
		},
	},
	{
		displayName: 'Add Owners',
		name: 'AddOwner',
		description: 'Comma-separated object IDs of the users to make owner',
		type: 'string',
		default: '',
		displayOptions: {
			show: {
				resource: ['group'],
				operation: ['editGroup'],
			},
		},
	},
	{
		displayName: 'Remove Owners',
		name: 'RemoveOwner',
		description: 'Comma-separated object IDs of the owners to remove',
		type: 'string',
		default: '',
		displayOptions: {
			show: {
				resource: ['group'],
				operation: ['editGroup'],
			},
		},
	},
	{
		displayName: 'Update Fields',
		name: 'updateFields',
		type: 'collection',
		placeholder: 'Add Field',
		default: {},
		displayOptions: {
			show: {
				resource: ['group'],
				operation: ['editGroup'],
			},
		},
		options: [
			{
				displayName: 'Allow External Senders',
				name: 'allowExternal',
				type: 'boolean',
				default: false,
				description: 'Whether people outside the organisation can email the group',
			},
			{
				displayName: 'Description',
				name: 'description',
				type: 'string',
				default: '',
			},
			{
				displayName: 'Display Name',
				name: 'displayName',
				type: 'string',
				default: '',
			},
			{
				displayName: 'Hide From Outlook Clients',
				name: 'hideFromOutlookClients',
				type: 'boolean',
				default: false,
				description: 'Whether to hide a Microsoft 365 group from Outlook clients',
			},
			{
				displayName: 'Mail Nickname',
				name: 'mailNickname',
				type: 'string',
				default: '',
			},
			{
				displayName: 'Membership Rule',
				name: 'membershipRules',
				type: 'string',
				default: '',
				description: 'New membership rule for a dynamic group',
			},
			{
				displayName: 'Send Copies to Members',
				name: 'sendCopies',
				type: 'boolean',
				default: false,
				description:
					'Whether members of a Microsoft 365 group get copies of group email in their inbox',
			},
			{
				displayName: 'Visibility',
				name: 'visibility',
				type: 'options',
				default: 'Private',
				description: 'Visibility of a Microsoft 365 group',
				options: [
					{ name: 'Private', value: 'Private' },
					{ name: 'Public', value: 'Public' },
				],
			},
		],
	},
];
