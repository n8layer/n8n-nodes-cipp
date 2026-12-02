import type { INodeProperties } from 'n8n-workflow';

export const calendarPermissionOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: {
				resource: ['calendarPermission'],
			},
		},
		options: [
			{
				name: 'List Calendar Permissions',
				value: 'getMany',
				action: 'List calendar permissions',
				routing: {
					request: {
						method: 'GET',
						url: '/ListCalendarPermissions',
						qs: {
							tenantFilter: '={{ $parameter.tenantFilter }}',
							UserID: '={{ $parameter.userId }}',
						},
					},
				},
			},
			{
				name: 'Edit Calendar Permissions',
				value: 'update',
				action: 'Edit calendar permissions',
				routing: {
					request: {
						method: 'POST',
						url: '/ExecModifyCalPerms',
						body: {
							tenantFilter: '={{ $parameter.tenantFilter }}',
							userID: '={{ $parameter.userId }}',
							// An empty FolderName lets CIPP look up the calendar folder itself, which also
							// works for mailboxes whose calendar has a localized name.
							permissions:
								'={{ [{ "UserID": $parameter.usertogetpermissions.split(",").map(u => u.trim()).filter(u => u !== "").map(u => ({ "value": u, "label": u, "type": "user" })), "PermissionLevel": { "value": ($parameter.permissions || "").replace(/ /g, ""), "label": $parameter.permissions }, "Modification": $parameter.removeaccess ? "Remove" : "Add", "FolderName": $parameter.FolderName || undefined, "CanViewPrivateItems": $parameter.CanViewPrivateItems === true, "SendNotificationToUser": $parameter.SendNotificationToUser === true }] }}',
						},
					},
				},
			},
		],
		default: 'getMany',
	},
];

export const calendarPermissionFields: INodeProperties[] = [
	{
		displayName: 'User ID',
		name: 'userId',
		type: 'string',
		required: true,
		description:
			'The email address (UPN) or object ID of the mailbox whose calendar to read or change',
		default: '',
		displayOptions: {
			show: {
				resource: ['calendarPermission'],
				operation: ['getMany', 'update'],
			},
		},
	},
	{
		displayName: 'Tenant Filter',
		name: 'tenantFilter',
		type: 'string',
		required: true,
		placeholder: 'contoso.onmicrosoft.com',
		description: 'The tenant ID or domain name of the mailbox',
		default: '',
		displayOptions: {
			show: {
				resource: ['calendarPermission'],
				operation: ['getMany', 'update'],
			},
		},
	},
	{
		displayName: 'Permission Level',
		name: 'permissions',
		type: 'options',
		required: true,
		default: 'Author',
		displayOptions: {
			show: {
				resource: ['calendarPermission'],
				operation: ['update'],
			},
		},
		options: [
			{ name: 'Author', value: 'Author' },
			{ name: 'Availability Only', value: 'AvailabilityOnly' },
			{ name: 'Contributor', value: 'Contributor' },
			{ name: 'Editor', value: 'Editor' },
			{ name: 'Limited Details', value: 'LimitedDetails' },
			{ name: 'Non Editing Author', value: 'NonEditingAuthor' },
			{ name: 'Owner', value: 'Owner' },
			{ name: 'Publishing Author', value: 'PublishingAuthor' },
			{ name: 'Publishing Editor', value: 'PublishingEditor' },
			{ name: 'Reviewer', value: 'Reviewer' },
		],
	},
	{
		displayName: 'User to Get Permissions',
		name: 'usertogetpermissions',
		type: 'string',
		default: '',
		description:
			'Email address (UPN) of the user who gets or loses access. Separate several users with commas.',
		required: true,
		displayOptions: {
			show: {
				resource: ['calendarPermission'],
				operation: ['update'],
			},
		},
	},
	{
		displayName: 'Folder Name',
		name: 'FolderName',
		type: 'string',
		default: '',
		placeholder: 'Calendar',
		description:
			'Name of the calendar folder. Leave empty to let CIPP find the default calendar, which also works when its name is localized.',
		displayOptions: {
			show: {
				resource: ['calendarPermission'],
				operation: ['update'],
			},
		},
	},
	{
		displayName: 'Remove Access',
		name: 'removeaccess',
		type: 'boolean',
		default: false,
		description: 'Whether to remove the permission instead of adding it',
		displayOptions: {
			show: {
				resource: ['calendarPermission'],
				operation: ['update'],
			},
		},
	},
	{
		displayName: 'Can View Private Items',
		name: 'CanViewPrivateItems',
		type: 'boolean',
		default: false,
		description: 'Whether the user can see items marked private (only applies to the Editor level)',
		displayOptions: {
			show: {
				resource: ['calendarPermission'],
				operation: ['update'],
				removeaccess: [false],
			},
		},
	},
	{
		displayName: 'Send Notification to User',
		name: 'SendNotificationToUser',
		type: 'boolean',
		default: false,
		description: 'Whether to email the user about the new permission',
		displayOptions: {
			show: {
				resource: ['calendarPermission'],
				operation: ['update'],
				removeaccess: [false],
			},
		},
	},
];
