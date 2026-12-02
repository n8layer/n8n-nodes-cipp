import { INodeType, INodeTypeDescription, NodeConnectionType } from 'n8n-workflow';

import { breachLookupFields, breachLookupOperations } from './descriptions/BreachLookupDescription';
import {
	calendarPermissionFields,
	calendarPermissionOperations,
} from './descriptions/CalendarPermissionDescription';
import { customScriptFields, customScriptOperations } from './descriptions/CustomScriptDescription';
import { githubFields, githubOperations } from './descriptions/GitHubDescription';
import { groupFields, groupOperations } from './descriptions/GroupDescription';
import { licenseFields, licenseOperations } from './descriptions/LicenseDescription';
import {
	reportBuilderFields,
	reportBuilderOperations,
} from './descriptions/ReportBuilderDescription';
import { tenantFields, tenantOperations } from './descriptions/TenantDescription';
import { userFields, userOperations } from './descriptions/UserDescription';

export class Cipp implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'CIPP',
		name: 'cipp',
		icon: 'file:Cipp.svg',
		group: ['transform'],
		version: 1,
		subtitle: '={{$parameter["operation"] + ": " + $parameter["resource"]}}',
		description: 'Interact with CIPP API',
		defaults: {
			name: 'CIPP',
		},
		inputs: [NodeConnectionType.Main],
		outputs: [NodeConnectionType.Main],
		usableAsTool: true,
		credentials: [
			{
				name: 'cippOAuth2Api',
				required: true,
			},
		],
		requestDefaults: {
			baseURL: '={{ $credentials.ApiUrl.replace(/\\/+$/, "") + "/api" }}',
			url: '',
			headers: {
				Accept: 'application/json',
				'Content-Type': 'application/json',
			},
		},
		properties: [
			{
				displayName: 'Resource',
				name: 'resource',
				type: 'options',
				noDataExpression: true,
				options: [
					{
						name: 'Breach Lookup',
						value: 'breachLookup',
					},
					{
						name: 'Calendar Permission',
						value: 'calendarPermission',
					},
					{
						name: 'Custom Script',
						value: 'customScript',
					},
					{
						name: 'GitHub',
						value: 'github',
					},
					{
						name: 'Group',
						value: 'group',
					},
					{
						name: 'License',
						value: 'license',
					},
					{
						name: 'Report Builder',
						value: 'reportBuilder',
					},
					{
						name: 'Tenant',
						value: 'tenant',
					},
					{
						name: 'User',
						value: 'user',
					},
				],
				default: 'tenant',
			},
			...tenantOperations,
			...tenantFields,
			...groupOperations,
			...groupFields,
			...calendarPermissionOperations,
			...calendarPermissionFields,
			...userOperations,
			...userFields,
			...licenseOperations,
			...licenseFields,
			...breachLookupOperations,
			...breachLookupFields,
			...customScriptOperations,
			...customScriptFields,
			...githubOperations,
			...githubFields,
			...reportBuilderOperations,
			...reportBuilderFields,
		],
	};
}
