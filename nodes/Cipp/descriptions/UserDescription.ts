import type { INodeProperties } from 'n8n-workflow';

import { setDefaultAttributes } from '../GenericFunctions';

// ----------------------------------------------------------------------------
//  Helpers
// ----------------------------------------------------------------------------

const usageLocations: Array<{ name: string; value: string }> = [
	{ name: 'Argentina', value: 'AR' },
	{ name: 'Australia', value: 'AU' },
	{ name: 'Austria', value: 'AT' },
	{ name: 'Belgium', value: 'BE' },
	{ name: 'Brazil', value: 'BR' },
	{ name: 'Canada', value: 'CA' },
	{ name: 'Chile', value: 'CL' },
	{ name: 'Colombia', value: 'CO' },
	{ name: 'Czechia', value: 'CZ' },
	{ name: 'Denmark', value: 'DK' },
	{ name: 'Egypt', value: 'EG' },
	{ name: 'Finland', value: 'FI' },
	{ name: 'France', value: 'FR' },
	{ name: 'Germany', value: 'DE' },
	{ name: 'Hong Kong', value: 'HK' },
	{ name: 'India', value: 'IN' },
	{ name: 'Indonesia', value: 'ID' },
	{ name: 'Ireland', value: 'IE' },
	{ name: 'Israel', value: 'IL' },
	{ name: 'Italy', value: 'IT' },
	{ name: 'Japan', value: 'JP' },
	{ name: 'Korea (Republic Of)', value: 'KR' },
	{ name: 'Luxembourg', value: 'LU' },
	{ name: 'Malaysia', value: 'MY' },
	{ name: 'Mexico', value: 'MX' },
	{ name: 'Netherlands', value: 'NL' },
	{ name: 'New Zealand', value: 'NZ' },
	{ name: 'Norway', value: 'NO' },
	{ name: 'Peru', value: 'PE' },
	{ name: 'Philippines', value: 'PH' },
	{ name: 'Poland', value: 'PL' },
	{ name: 'Portugal', value: 'PT' },
	{ name: 'Qatar', value: 'QA' },
	{ name: 'Saudi Arabia', value: 'SA' },
	{ name: 'Singapore', value: 'SG' },
	{ name: 'South Africa', value: 'ZA' },
	{ name: 'Spain', value: 'ES' },
	{ name: 'Sweden', value: 'SE' },
	{ name: 'Switzerland', value: 'CH' },
	{ name: 'Taiwan', value: 'TW' },
	{ name: 'Thailand', value: 'TH' },
	{ name: 'United Arab Emirates', value: 'AE' },
	{ name: 'United Kingdom', value: 'GB' },
	{ name: 'United States of America', value: 'US' },
	{ name: 'Uruguay', value: 'UY' },
];

const usageLocationLabels = JSON.stringify(
	Object.fromEntries(usageLocations.map((location) => [location.value, location.name])),
);

/** Expression for a CIPP usage location object ({ value, label }) from an ISO country code */
const usageLocationExpr = (param: string) =>
	`={{ $parameter.${param} ? { value: $parameter.${param}, label: (${usageLocationLabels})[$parameter.${param}] || $parameter.${param} } : undefined }}`;

/** Expression for a CIPP picker list ([{ value, label, addedFields }]) from a comma-separated parameter */
const pickerList = (param: string) =>
	`={{ $parameter.${param} ? $parameter.${param}.split(",").map(e => e.trim()).filter(e => e !== "").map(e => ({ value: e, label: e, addedFields: {} })) : undefined }}`;

/** Expression for a single CIPP picker value ({ value, label, addedFields }) */
const pickerValue = (param: string) =>
	`={{ $parameter.${param} ? { value: $parameter.${param}, label: $parameter.${param}, addedFields: {} } : undefined }}`;

/** Expression for a plain string array from a comma-separated parameter */
const stringList = (param: string) =>
	`={{ $parameter.${param} ? $parameter.${param}.split(",").map(e => e.trim()).filter(e => e !== "") : undefined }}`;

const scheduledExpr =
	'={{ $parameter.Scheduled ? { "enabled": true, "date": Math.floor(new Date($parameter.Scheduled).getTime() / 1000) } : { "enabled": false } }}';

const postExecutionExpr =
	'={{ ($parameter.webhook || $parameter.email || $parameter.psa) ? { "Webhook": $parameter.webhook === true, "Email": $parameter.email === true, "PSA": $parameter.psa === true } : undefined }}';

const show = (operation: string[], extra: Record<string, Array<string | boolean>> = {}) => ({
	show: {
		resource: ['user'],
		operation,
		...extra,
	},
});

// ----------------------------------------------------------------------------
//  Operations
// ----------------------------------------------------------------------------

export const userOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: {
				resource: ['user'],
			},
		},
		options: [
			{
				name: 'Add Guest',
				value: 'addGuest',
				description: 'Invite a guest user to a tenant',
				action: 'Add guest',
				routing: {
					request: {
						method: 'POST',
						url: '/AddGuest',
						body: {
							tenantFilter: '={{ $parameter.tenantFilter }}',
							displayName: '={{ $parameter.displayname }}',
							mail: '={{ $parameter.emailaddress }}',
							message: '={{ $parameter.message || undefined }}',
							redirectUri: '={{ $parameter.redirecturl || undefined }}',
							sendInvite: '={{ $parameter.sendInvite }}',
						},
					},
				},
			},
			{
				name: 'Add User',
				value: 'addUser',
				action: 'Add user',
				routing: {
					send: {
						preSend: [setDefaultAttributes],
					},
					request: {
						method: 'POST',
						url: '/AddUser',
						body: {
							tenantFilter: '={{ $parameter.tenantFilter }}',
							usageLocation: usageLocationExpr('usageLocation'),
							givenName: '={{ $parameter.givenName }}',
							surname: '={{ $parameter.surname }}',
							displayName: '={{ $parameter.displayName }}',
							username: '={{ $parameter.username }}',
							primDomain:
								'={{ { value: $parameter.primDomain, label: $parameter.primDomain, addedFields: {} } }}',
							Autopassword: '={{ $parameter.Autopassword }}',
							MustChangePass: '={{ $parameter.MustChangePass }}',
							password:
								'={{ $parameter.Autopassword ? undefined : ($parameter.password || undefined) }}',
							licenses:
								'={{ $parameter.licenseSkuIds ? $parameter.licenseSkuIds.split(",").map(s => s.trim()).filter(s => s !== "").map(s => ({ label: "License SKU: " + s, value: s, addedFields: {} })) : undefined }}',
							sherwebLicense:
								'={{ $parameter.sherweb ? { label: $parameter.sherwebLicense, value: $parameter.sherwebLicense, addedFields: {} } : undefined }}',
							jobTitle: '={{ $parameter.jobTitle || undefined }}',
							streetAddress: '={{ $parameter.streetAddress || undefined }}',
							city: '={{ $parameter.city || undefined }}',
							state: '={{ $parameter.state || undefined }}',
							postalCode: '={{ $parameter.postalCode || undefined }}',
							country: '={{ $parameter.country || undefined }}',
							companyName: '={{ $parameter.companyName || undefined }}',
							department: '={{ $parameter.department || undefined }}',
							mobilePhone: '={{ $parameter.mobilePhone || undefined }}',
							businessPhones: stringList('businessPhones'),
							otherMails: stringList('otherMails'),
							setManager: pickerValue('setManager'),
							copyFrom: pickerValue('copyFromUser'),
							AddToGroups: pickerList('addToGroups'),
							Scheduled: scheduledExpr,
							PostExecution: postExecutionExpr,
						},
					},
				},
			},
			{
				name: 'Edit User',
				value: 'updateUser',
				description: "Change a user's profile, licenses, manager or group memberships",
				action: 'Edit user',
				routing: {
					request: {
						method: 'POST',
						url: '/EditUser',
						body: {
							id: '={{ $parameter.userId }}',
							tenantFilter: '={{ $parameter.tenantFilter }}',
							// CIPP rebuilds the UPN from username + Domain, so both must always be sent
							userPrincipalName: '={{ $parameter.userPrincipalName }}',
							username: '={{ $parameter.userPrincipalName.split("@")[0] }}',
							Domain: '={{ $parameter.userPrincipalName.split("@")[1] }}',
							givenName: '={{ $parameter.updateFields.givenName || undefined }}',
							surname: '={{ $parameter.updateFields.surname || undefined }}',
							displayName: '={{ $parameter.updateFields.displayName || undefined }}',
							jobTitle: '={{ $parameter.updateFields.jobTitle || undefined }}',
							department: '={{ $parameter.updateFields.department || undefined }}',
							companyName: '={{ $parameter.updateFields.companyName || undefined }}',
							streetAddress: '={{ $parameter.updateFields.streetAddress || undefined }}',
							city: '={{ $parameter.updateFields.city || undefined }}',
							state: '={{ $parameter.updateFields.state || undefined }}',
							postalCode: '={{ $parameter.updateFields.postalCode || undefined }}',
							country: '={{ $parameter.updateFields.country || undefined }}',
							mobilePhone: '={{ $parameter.updateFields.mobilePhone || undefined }}',
							businessPhones: stringList('updateFields.businessPhones'),
							otherMails: stringList('updateFields.otherMails'),
							usageLocation: usageLocationExpr('updateFields.usageLocation'),
							password: '={{ $parameter.updateFields.password || undefined }}',
							MustChangePass:
								'={{ $parameter.updateFields.password ? $parameter.updateFields.mustChangePass !== false : undefined }}',
							setManager: pickerValue('updateFields.setManager'),
							CopyFrom: pickerValue('updateFields.copyFrom'),
							AddToGroups: pickerList('updateFields.addToGroups'),
							RemoveFromGroups: pickerList('updateFields.removeFromGroups'),
							licenses:
								'={{ $parameter.updateFields.licenseSkuIds ? $parameter.updateFields.licenseSkuIds.split(",").map(s => s.trim()).filter(s => s !== "").map(s => ({ label: "License SKU: " + s, value: s, addedFields: {} })) : undefined }}',
							removeLicenses:
								'={{ $parameter.updateFields.licenseSkuIds ? $parameter.updateFields.replaceLicenses === true : undefined }}',
						},
					},
				},
			},
			{
				name: 'Exec Restore Deleted User',
				value: 'execRestoreDeletedUser',
				description:
					'Restore a deleted user (or other deleted directory object) from the recycle bin',
				action: 'Exec restore deleted user',
				routing: {
					request: {
						method: 'POST',
						url: '/ExecRestoreDeleted',
						body: {
							ID: '={{ $parameter.id }}',
							tenantFilter: '={{ $parameter.tenantFilter }}',
						},
					},
				},
			},
			{
				name: 'List All Users',
				value: 'getMany',
				action: 'List all users',
				routing: {
					request: {
						method: 'GET',
						url: '/ListUsers',
						qs: {
							tenantFilter: '={{ $parameter.tenantFilter }}',
							graphFilter: '={{ $parameter.listOptions.graphFilter || undefined }}',
							UseReportDB: '={{ $parameter.listOptions.useReportDB ? true : undefined }}',
						},
					},
				},
			},
			{
				name: 'List Conditional Access Policies',
				value: 'getUserConditionalAccessPolicies',
				description: "List the tenant's Conditional Access policies",
				action: 'List conditional access policies',
				routing: {
					request: {
						method: 'GET',
						url: '/ListConditionalAccessPolicies',
						qs: {
							tenantFilter: '={{ $parameter.tenantFilter }}',
						},
					},
				},
			},
			{
				name: 'List User',
				value: 'getUser',
				action: 'List user',
				routing: {
					request: {
						method: 'GET',
						url: '/ListUsers',
						qs: {
							tenantFilter: '={{ $parameter.tenantFilter }}',
							UserID: '={{ $parameter.userId }}',
						},
					},
				},
			},
			{
				name: 'List User Counts',
				value: 'getUserCounts',
				action: 'List user counts',
				routing: {
					request: {
						method: 'GET',
						url: '/ListUserCounts',
						qs: {
							tenantFilter: '={{ $parameter.tenantFilter }}',
						},
					},
				},
			},
			{
				name: 'List User Devices',
				value: 'getUserDevices',
				action: 'List user devices',
				routing: {
					request: {
						method: 'GET',
						url: '/ListUserDevices',
						qs: {
							tenantFilter: '={{ $parameter.tenantFilter }}',
							UserID: '={{ $parameter.userId }}',
						},
					},
				},
			},
			{
				name: 'List User Groups',
				value: 'getUserGroups',
				action: 'List user groups',
				routing: {
					request: {
						method: 'GET',
						url: '/ListUserGroups',
						qs: {
							tenantFilter: '={{ $parameter.tenantFilter }}',
							userId: '={{ $parameter.userId }}',
						},
					},
				},
			},
			{
				name: 'Offboard User',
				value: 'offboardUser',
				description: 'Queue the CIPP offboarding job for one or more users',
				action: 'Offboard user',
				routing: {
					request: {
						method: 'POST',
						url: '/ExecOffboardUser',
						body: {
							tenantFilter:
								'={{ { value: $parameter.tenantDomain, label: ($parameter.tenantLabel ? $parameter.tenantLabel + " (" + $parameter.tenantDomain + ")" : $parameter.tenantDomain), type: "Tenant", addedFields: { defaultDomainName: $parameter.tenantDomain, displayName: $parameter.tenantLabel || $parameter.tenantDomain } } }}',
							user: '={{ $parameter.userEmail.split(",").map(e => e.trim()).filter(e => e !== "").map(e => ({ value: e, label: ($parameter.userName && !$parameter.userEmail.includes(",")) ? $parameter.userName + " (" + e + ")" : e, addedFields: {} })) }}',
							ConvertToShared: '={{ $parameter.ConvertToShared }}',
							RemoveLicenses: '={{ $parameter.RemoveLicenses }}',
							ResetPass: '={{ $parameter.ResetPass }}',
							DeleteUser: '={{ $parameter.DeleteUser }}',
							RemoveMFADevices: '={{ $parameter.RemoveMFADevices }}',
							RevokeSessions: '={{ $parameter.RevokeSessions }}',
							RemoveGroups: '={{ $parameter.RemoveGroups }}',
							removePermissions: '={{ $parameter.removePermissions }}',
							RemoveMobile: '={{ $parameter.RemoveMobile }}',
							RemoveRules: '={{ $parameter.RemoveRules }}',
							DisableSignIn: '={{ $parameter.DisableSignIn }}',
							HideFromGAL: '={{ $parameter.HideFromGAL }}',
							removeCalendarInvites: '={{ $parameter.removeCalendarInvites }}',
							ClearImmutableId: '={{ $parameter.ClearImmutableId }}',
							disableForwarding: '={{ $parameter.disableForwarding }}',
							forward:
								'={{ $parameter.forward ? { value: $parameter.forward, label: $parameter.forward } : undefined }}',
							KeepCopy: '={{ $parameter.forward ? $parameter.KeepCopy : undefined }}',
							removeCalendarPermissions:
								'={{ $parameter.offboardOptions.removeCalendarPermissions }}',
							WipeMobile: '={{ $parameter.offboardOptions.WipeMobile }}',
							RemoveGroupOwnership: '={{ $parameter.offboardOptions.RemoveGroupOwnership }}',
							NewGroupOwner: pickerValue('offboardOptions.NewGroupOwner'),
							RemoveRoles: '={{ $parameter.offboardOptions.RemoveRoles }}',
							RemoveTeamsPhoneDID: '={{ $parameter.offboardOptions.RemoveTeamsPhoneDID }}',
							DisableOneDriveSharing: '={{ $parameter.offboardOptions.DisableOneDriveSharing }}',
							OOO: '={{ $parameter.offboardOptions.OOO || undefined }}',
							AccessNoAutomap: pickerList('offboardOptions.AccessNoAutomap'),
							AccessAutomap: pickerList('offboardOptions.AccessAutomap'),
							AccessSendAs: pickerList('offboardOptions.AccessSendAs'),
							AccessSendOnBehalf: pickerList('offboardOptions.AccessSendOnBehalf'),
							OnedriveAccess: pickerList('offboardOptions.OnedriveAccess'),
							reference: '={{ $parameter.offboardOptions.reference || undefined }}',
							Scheduled: scheduledExpr,
							PostExecution:
								'={{ ($parameter.webhook || $parameter.email || $parameter.psa) ? { "webhook": $parameter.webhook === true, "email": $parameter.email === true, "psa": $parameter.psa === true } : undefined }}',
						},
					},
				},
			},
			{
				name: 'Universal Search',
				value: 'universalSearch',
				description: 'Search users, groups, applications or licenses across all tenants',
				action: 'Universal search',
				routing: {
					request: {
						method: 'GET',
						url: '/ExecUniversalSearchV2',
						qs: {
							searchTerms: '={{ $parameter.name }}',
							type: '={{ $parameter.searchType }}',
							limit: '={{ $parameter.limit }}',
						},
					},
				},
			},
		],
		default: 'getUser',
	},
];

// ----------------------------------------------------------------------------
//  Fields
// ----------------------------------------------------------------------------

export const userFields: INodeProperties[] = [
	// ------------------------------------------------------------------
	//  Shared: tenant and user
	// ------------------------------------------------------------------
	{
		displayName: 'Tenant Filter',
		name: 'tenantFilter',
		type: 'string',
		default: '',
		required: true,
		placeholder: 'contoso.onmicrosoft.com',
		description: 'Tenant domain or ID',
		displayOptions: show([
			'addGuest',
			'addUser',
			'updateUser',
			'execRestoreDeletedUser',
			'getUser',
			'getUserConditionalAccessPolicies',
			'getUserCounts',
			'getUserDevices',
			'getUserGroups',
		]),
	},
	{
		displayName: 'Tenant Filter',
		name: 'tenantFilter',
		type: 'string',
		default: 'AllTenants',
		required: true,
		description: 'Tenant domain or ID, or "AllTenants" to list users from every tenant',
		displayOptions: show(['getMany']),
	},
	{
		displayName: 'User ID',
		name: 'userId',
		type: 'string',
		default: '',
		required: true,
		description: 'Object ID or UPN of the user',
		displayOptions: show(['getUser', 'getUserDevices', 'getUserGroups']),
	},
	{
		displayName: 'User ID',
		name: 'userId',
		type: 'string',
		default: '',
		required: true,
		description: 'Object ID (GUID) of the user to edit',
		displayOptions: show(['updateUser']),
	},
	{
		displayName: 'Deleted Object ID',
		name: 'id',
		type: 'string',
		default: '',
		required: true,
		description: 'Object ID (GUID) of the deleted user',
		displayOptions: show(['execRestoreDeletedUser']),
	},

	// ------------------------------------------------------------------
	//  user: getMany
	// ------------------------------------------------------------------
	{
		displayName: 'Options',
		name: 'listOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['getMany']),
		options: [
			{
				displayName: 'Graph Filter',
				name: 'graphFilter',
				type: 'string',
				default: '',
				placeholder: 'accountEnabled eq false',
				description: 'OData $filter passed to Microsoft Graph',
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

	// ------------------------------------------------------------------
	//  user: addGuest
	// ------------------------------------------------------------------
	{
		displayName: 'Display Name',
		name: 'displayname',
		type: 'string',
		default: '',
		required: true,
		displayOptions: show(['addGuest']),
	},
	{
		displayName: 'Email Address',
		name: 'emailaddress',
		type: 'string',
		default: '',
		required: true,
		placeholder: 'name@example.com',
		displayOptions: show(['addGuest']),
	},
	{
		displayName: 'Send Invite',
		name: 'sendInvite',
		type: 'boolean',
		default: true,
		description: 'Whether Microsoft should email the invitation to the guest',
		displayOptions: show(['addGuest']),
	},
	{
		displayName: 'Invite Message',
		name: 'message',
		type: 'string',
		typeOptions: { rows: 3 },
		default: '',
		description: 'Custom text for the invitation email',
		displayOptions: show(['addGuest']),
	},
	{
		displayName: 'Redirect URL',
		name: 'redirecturl',
		type: 'string',
		default: '',
		placeholder: 'https://myapps.microsoft.com',
		description: 'Where the guest lands after accepting. Defaults to https://myapps.microsoft.com.',
		displayOptions: show(['addGuest']),
	},

	// ------------------------------------------------------------------
	//  user: addUser
	// ------------------------------------------------------------------
	{
		displayName: 'Usage Location',
		name: 'usageLocation',
		type: 'options',
		default: 'US',
		required: true,
		description: 'The usage location for the user',
		options: usageLocations,
		displayOptions: show(['addUser']),
	},
	{
		displayName: 'First Name',
		name: 'givenName',
		type: 'string',
		default: '',
		required: true,
		displayOptions: show(['addUser']),
	},
	{
		displayName: 'Last Name',
		name: 'surname',
		type: 'string',
		default: '',
		required: true,
		displayOptions: show(['addUser']),
	},
	{
		displayName: 'Display Name',
		name: 'displayName',
		type: 'string',
		default: '',
		required: true,
		displayOptions: show(['addUser']),
	},
	{
		displayName: 'Username',
		name: 'username',
		type: 'string',
		default: '',
		required: true,
		description: 'The username for the user (without domain)',
		displayOptions: show(['addUser']),
	},
	{
		displayName: 'Primary Domain',
		name: 'primDomain',
		type: 'string',
		default: '',
		required: true,
		placeholder: 'contoso.com',
		displayOptions: show(['addUser']),
	},
	{
		displayName: 'Auto Generate Password',
		name: 'Autopassword',
		type: 'boolean',
		default: true,
		description: 'Whether to automatically generate a password',
		displayOptions: show(['addUser']),
	},
	{
		displayName: 'Password',
		name: 'password',
		type: 'string',
		typeOptions: { password: true },
		default: '',
		displayOptions: show(['addUser'], { Autopassword: [false] }),
	},
	{
		displayName: 'Must Change Password',
		name: 'MustChangePass',
		type: 'boolean',
		default: true,
		description: 'Whether the user must change their password at next sign-in',
		displayOptions: show(['addUser']),
	},
	{
		displayName: 'License SKU IDs',
		name: 'licenseSkuIds',
		type: 'string',
		default: '',
		description:
			'Comma-separated license SKU IDs to assign (e.g. "f245ecc8-75af-4f8e-b61f-27d8114de5f3")',
		displayOptions: show(['addUser']),
	},
	{
		displayName: 'Enable Sherweb License Purchase',
		name: 'sherweb',
		type: 'boolean',
		default: false,
		description: 'Whether to buy a Sherweb license when none are free',
		displayOptions: show(['addUser']),
	},
	{
		displayName: 'Sherweb License SKU',
		name: 'sherwebLicense',
		type: 'string',
		default: '',
		required: true,
		placeholder: 'M365-SMB-BUSINESS-STANDARD',
		displayOptions: show(['addUser'], { sherweb: [true] }),
	},
	{
		displayName: 'Job Title',
		name: 'jobTitle',
		type: 'string',
		default: '',
		displayOptions: show(['addUser']),
	},
	{
		displayName: 'Department',
		name: 'department',
		type: 'string',
		default: '',
		displayOptions: show(['addUser']),
	},
	{
		displayName: 'Company Name',
		name: 'companyName',
		type: 'string',
		default: '',
		displayOptions: show(['addUser']),
	},
	{
		displayName: 'Street Address',
		name: 'streetAddress',
		type: 'string',
		default: '',
		displayOptions: show(['addUser']),
	},
	{
		displayName: 'City',
		name: 'city',
		type: 'string',
		default: '',
		displayOptions: show(['addUser']),
	},
	{
		displayName: 'State/Province',
		name: 'state',
		type: 'string',
		default: '',
		displayOptions: show(['addUser']),
	},
	{
		displayName: 'Postal Code',
		name: 'postalCode',
		type: 'string',
		default: '',
		displayOptions: show(['addUser']),
	},
	{
		displayName: 'Country',
		name: 'country',
		type: 'string',
		default: '',
		displayOptions: show(['addUser']),
	},
	{
		displayName: 'Mobile Phone',
		name: 'mobilePhone',
		type: 'string',
		default: '',
		displayOptions: show(['addUser']),
	},
	{
		displayName: 'Business Phones',
		name: 'businessPhones',
		type: 'string',
		default: '',
		description: 'Comma-separated business phone numbers',
		displayOptions: show(['addUser']),
	},
	{
		displayName: 'Other Email Addresses',
		name: 'otherMails',
		type: 'string',
		default: '',
		description: 'Comma-separated alternative email addresses',
		displayOptions: show(['addUser']),
	},
	{
		displayName: 'Default Attributes',
		name: 'defaultAttributes',
		type: 'json',
		default: '{}',
		description:
			'Extra Graph user properties to set, as JSON. Both { "employeeId": "123" } and { "employeeId": { "value": "123" } } work.',
		displayOptions: show(['addUser']),
	},
	{
		displayName: 'Set Manager',
		name: 'setManager',
		type: 'string',
		default: '',
		description: "UPN or object ID of the user's manager",
		displayOptions: show(['addUser']),
	},
	{
		displayName: 'Copy Groups From User',
		name: 'copyFromUser',
		type: 'string',
		default: '',
		description: 'UPN or object ID of a user whose group memberships to copy',
		displayOptions: show(['addUser']),
	},
	{
		displayName: 'Add to Groups',
		name: 'addToGroups',
		type: 'string',
		default: '',
		description: 'Comma-separated object IDs of groups to add the new user to',
		displayOptions: show(['addUser']),
	},

	// ------------------------------------------------------------------
	//  user: updateUser
	// ------------------------------------------------------------------
	{
		displayName: 'User Principal Name',
		name: 'userPrincipalName',
		type: 'string',
		default: '',
		required: true,
		placeholder: 'jane@contoso.com',
		description:
			"The user's UPN. Enter the current UPN to keep it, or a new one to rename the user. CIPP always needs it.",
		displayOptions: show(['updateUser']),
	},
	{
		displayName: 'Update Fields',
		name: 'updateFields',
		type: 'collection',
		placeholder: 'Add Field',
		default: {},
		displayOptions: show(['updateUser']),
		options: [
			{
				displayName: 'Add to Groups',
				name: 'addToGroups',
				type: 'string',
				default: '',
				description: 'Comma-separated object IDs of groups to add the user to',
			},
			{
				displayName: 'Business Phones',
				name: 'businessPhones',
				type: 'string',
				default: '',
				description: 'Comma-separated business phone numbers',
			},
			{ displayName: 'City', name: 'city', type: 'string', default: '' },
			{ displayName: 'Company Name', name: 'companyName', type: 'string', default: '' },
			{
				displayName: 'Copy Groups From User',
				name: 'copyFrom',
				type: 'string',
				default: '',
				description: 'UPN or object ID of a user whose group memberships to copy',
			},
			{ displayName: 'Country', name: 'country', type: 'string', default: '' },
			{ displayName: 'Department', name: 'department', type: 'string', default: '' },
			{ displayName: 'Display Name', name: 'displayName', type: 'string', default: '' },
			{ displayName: 'First Name', name: 'givenName', type: 'string', default: '' },
			{ displayName: 'Job Title', name: 'jobTitle', type: 'string', default: '' },
			{ displayName: 'Last Name', name: 'surname', type: 'string', default: '' },
			{
				displayName: 'License SKU IDs',
				name: 'licenseSkuIds',
				type: 'string',
				default: '',
				description: 'Comma-separated license SKU IDs to assign',
			},
			{ displayName: 'Mobile Phone', name: 'mobilePhone', type: 'string', default: '' },
			{
				displayName: 'Must Change Password',
				name: 'mustChangePass',
				type: 'boolean',
				default: true,
				description: 'Whether the user must change the new password at next sign-in',
			},
			{
				displayName: 'Other Email Addresses',
				name: 'otherMails',
				type: 'string',
				default: '',
				description: 'Comma-separated alternative email addresses',
			},
			{
				displayName: 'Password',
				name: 'password',
				type: 'string',
				typeOptions: { password: true },
				default: '',
				description: 'Set a new password',
			},
			{ displayName: 'Postal Code', name: 'postalCode', type: 'string', default: '' },
			{
				displayName: 'Remove From Groups',
				name: 'removeFromGroups',
				type: 'string',
				default: '',
				description: 'Comma-separated object IDs of groups to remove the user from',
			},
			{
				displayName: 'Replace Existing Licenses',
				name: 'replaceLicenses',
				type: 'boolean',
				default: false,
				description:
					'Whether to remove licenses that are not in License SKU IDs (otherwise the listed licenses are only added)',
			},
			{
				displayName: 'Set Manager',
				name: 'setManager',
				type: 'string',
				default: '',
				description: "UPN or object ID of the user's manager",
			},
			{ displayName: 'State/Province', name: 'state', type: 'string', default: '' },
			{ displayName: 'Street Address', name: 'streetAddress', type: 'string', default: '' },
			{
				displayName: 'Usage Location',
				name: 'usageLocation',
				type: 'options',
				default: 'US',
				options: usageLocations,
			},
		],
	},

	// ------------------------------------------------------------------
	//  user: addUser + offboardUser (schedule and notifications)
	// ------------------------------------------------------------------
	{
		displayName: 'Scheduled',
		name: 'Scheduled',
		type: 'dateTime',
		default: '',
		description: 'Run at this date and time instead of now. Leave empty to run immediately.',
		displayOptions: show(['addUser', 'offboardUser']),
	},
	{
		displayName: 'Send Results to Webhook',
		name: 'webhook',
		type: 'boolean',
		default: false,
		description: 'Whether CIPP sends the results to its configured webhook',
		displayOptions: show(['addUser', 'offboardUser']),
	},
	{
		displayName: 'Send Results to Email',
		name: 'email',
		type: 'boolean',
		default: false,
		description: 'Whether CIPP emails the results to its configured address',
		displayOptions: show(['addUser', 'offboardUser']),
	},
	{
		displayName: 'Send Results to PSA',
		name: 'psa',
		type: 'boolean',
		default: false,
		description: 'Whether CIPP sends the results to the configured PSA',
		displayOptions: show(['addUser', 'offboardUser']),
	},

	// ------------------------------------------------------------------
	//  user: offboardUser
	// ------------------------------------------------------------------
	{
		displayName: 'Tenant Domain',
		name: 'tenantDomain',
		type: 'string',
		default: '',
		required: true,
		placeholder: 'contoso.com',
		description: 'Default domain name of the tenant',
		displayOptions: show(['offboardUser']),
	},
	{
		displayName: 'Tenant Label',
		name: 'tenantLabel',
		type: 'string',
		default: '',
		placeholder: 'Contoso Ltd',
		description: 'Display name of the tenant, shown in CIPP. Optional.',
		displayOptions: show(['offboardUser']),
	},
	{
		displayName: 'User Email',
		name: 'userEmail',
		type: 'string',
		default: '',
		required: true,
		placeholder: 'jane@contoso.com',
		description: 'UPN of the user to offboard. Separate several users with commas.',
		displayOptions: show(['offboardUser']),
	},
	{
		displayName: 'User Name',
		name: 'userName',
		type: 'string',
		default: '',
		placeholder: 'Jane Doe',
		description: 'Display name of the user, shown in CIPP. Optional; ignored for several users.',
		displayOptions: show(['offboardUser']),
	},
	{
		displayName: 'Convert to Shared Mailbox',
		name: 'ConvertToShared',
		type: 'boolean',
		default: true,
		displayOptions: show(['offboardUser']),
	},
	{
		displayName: 'Remove Licenses',
		name: 'RemoveLicenses',
		type: 'boolean',
		default: true,
		displayOptions: show(['offboardUser']),
	},
	{
		displayName: 'Reset Password',
		name: 'ResetPass',
		type: 'boolean',
		default: true,
		displayOptions: show(['offboardUser']),
	},
	{
		displayName: 'Delete User',
		name: 'DeleteUser',
		type: 'boolean',
		default: true,
		description: 'Whether to delete the user account at the end of offboarding',
		displayOptions: show(['offboardUser']),
	},
	{
		displayName: 'Remove MFA Devices',
		name: 'RemoveMFADevices',
		type: 'boolean',
		default: true,
		displayOptions: show(['offboardUser']),
	},
	{
		displayName: 'Revoke Sessions',
		name: 'RevokeSessions',
		type: 'boolean',
		default: true,
		displayOptions: show(['offboardUser']),
	},
	{
		displayName: 'Remove Groups',
		name: 'RemoveGroups',
		type: 'boolean',
		default: true,
		displayOptions: show(['offboardUser']),
	},
	{
		displayName: 'Remove Mailbox Permissions',
		name: 'removePermissions',
		type: 'boolean',
		default: true,
		description: 'Whether to remove all mailbox permissions the user has',
		displayOptions: show(['offboardUser']),
	},
	{
		displayName: 'Remove Mobile Devices',
		name: 'RemoveMobile',
		type: 'boolean',
		default: true,
		displayOptions: show(['offboardUser']),
	},
	{
		displayName: 'Remove Inbox Rules',
		name: 'RemoveRules',
		type: 'boolean',
		default: true,
		displayOptions: show(['offboardUser']),
	},
	{
		displayName: 'Disable Sign In',
		name: 'DisableSignIn',
		type: 'boolean',
		default: true,
		displayOptions: show(['offboardUser']),
	},
	{
		displayName: 'Hide From GAL',
		name: 'HideFromGAL',
		type: 'boolean',
		default: true,
		description: 'Whether to hide the user from the Global Address List',
		displayOptions: show(['offboardUser']),
	},
	{
		displayName: 'Remove Calendar Invites',
		name: 'removeCalendarInvites',
		type: 'boolean',
		default: true,
		displayOptions: show(['offboardUser']),
	},
	{
		displayName: 'Clear Immutable ID',
		name: 'ClearImmutableId',
		type: 'boolean',
		default: true,
		displayOptions: show(['offboardUser']),
	},
	{
		displayName: 'Disable Forwarding',
		name: 'disableForwarding',
		type: 'boolean',
		default: false,
		displayOptions: show(['offboardUser']),
	},
	{
		displayName: 'Forward Email To',
		name: 'forward',
		type: 'string',
		default: '',
		description: "Email address to forward the user's mail to",
		displayOptions: show(['offboardUser']),
	},
	{
		displayName: 'Keep Copy of Forwarded Mail',
		name: 'KeepCopy',
		type: 'boolean',
		default: false,
		description: 'Whether to keep a copy in the original mailbox when forwarding',
		displayOptions: show(['offboardUser']),
	},
	{
		displayName: 'Additional Options',
		name: 'offboardOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: show(['offboardUser']),
		options: [
			{
				displayName: 'Disable OneDrive Sharing',
				name: 'DisableOneDriveSharing',
				type: 'boolean',
				default: true,
			},
			{
				displayName: 'Full Access (No Automap)',
				name: 'AccessNoAutomap',
				type: 'string',
				default: '',
				description: 'Comma-separated UPNs to get full mailbox access without automapping',
			},
			{
				displayName: 'Full Access (With Automap)',
				name: 'AccessAutomap',
				type: 'string',
				default: '',
				description: 'Comma-separated UPNs to get full mailbox access with automapping',
			},
			{
				displayName: 'New Group Owner',
				name: 'NewGroupOwner',
				type: 'string',
				default: '',
				description: 'UPN of the user who takes over the groups this user owns',
			},
			{
				displayName: 'OneDrive Access',
				name: 'OnedriveAccess',
				type: 'string',
				default: '',
				description: "Comma-separated UPNs to get access to the user's OneDrive",
			},
			{
				displayName: 'Out of Office Message',
				name: 'OOO',
				type: 'string',
				typeOptions: { rows: 3 },
				default: '',
				description: 'Automatic reply to set on the mailbox (HTML allowed)',
			},
			{
				displayName: 'Reference',
				name: 'reference',
				type: 'string',
				default: '',
				description: 'Free-text reference (such as a ticket number) stored with the task',
			},
			{
				displayName: 'Remove Admin Roles',
				name: 'RemoveRoles',
				type: 'boolean',
				default: true,
			},
			{
				displayName: 'Remove Calendar Permissions',
				name: 'removeCalendarPermissions',
				type: 'boolean',
				default: true,
				description: "Whether to remove the user's access to other people's calendars",
			},
			{
				displayName: 'Remove Group Ownership',
				name: 'RemoveGroupOwnership',
				type: 'boolean',
				default: true,
			},
			{
				displayName: 'Remove Teams Phone Number',
				name: 'RemoveTeamsPhoneDID',
				type: 'boolean',
				default: true,
			},
			{
				displayName: 'Send As Access',
				name: 'AccessSendAs',
				type: 'string',
				default: '',
				description: 'Comma-separated UPNs to get Send As permission',
			},
			{
				displayName: 'Send On Behalf Access',
				name: 'AccessSendOnBehalf',
				type: 'string',
				default: '',
				description: 'Comma-separated UPNs to get Send on Behalf permission',
			},
			{
				displayName: 'Wipe Mobile Devices',
				name: 'WipeMobile',
				type: 'boolean',
				default: false,
				description: 'Whether to wipe the mobile devices (rather than only removing them)',
			},
		],
	},

	// ------------------------------------------------------------------
	//  user: universalSearch
	// ------------------------------------------------------------------
	{
		displayName: 'Search Term',
		name: 'name',
		type: 'string',
		default: '',
		required: true,
		displayOptions: show(['universalSearch']),
	},
	{
		displayName: 'Search In',
		name: 'searchType',
		type: 'options',
		default: 'Users',
		displayOptions: show(['universalSearch']),
		options: [
			{ name: 'Applications', value: 'Applications' },
			{ name: 'Groups', value: 'Groups' },
			{ name: 'Licenses', value: 'Licenses' },
			{ name: 'Users', value: 'Users' },
		],
	},
	{
		displayName: 'Limit',
		name: 'limit',
		type: 'number',
		typeOptions: { minValue: 1 },
		default: 50,
		description: 'Max number of results to return',
		displayOptions: show(['universalSearch']),
	},
];
