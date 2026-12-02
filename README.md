# n8n-nodes-cipp

This is an n8n community node. It lets you use CIPP in your n8n workflows.

CIPP (CyberDrain Improved Partner Portal) is an open-source Microsoft 365 multi-tenant management solution designed for MSPs. It provides centralized user management, standardization tools, security features, and comprehensive reporting across multiple Microsoft 365 tenants.

[n8n](https://n8n.io/) is a [fair-code licensed](https://docs.n8n.io/reference/license/) workflow automation platform.

[Installation](#installation)  
[Operations](#operations)  
[Credentials](#credentials)  
[Compatibility](#compatibility)  

## Installation

Follow the [installation guide](https://docs.n8n.io/integrations/community-nodes/installation/) in the n8n community nodes documentation.

## Operations

This node supports the following operations:

### Breach Lookup
- **Check Account or Domain**: Check an email address or domain against Have I Been Pwned.
- **List Tenant Breaches**: Return CIPP's cached breach results for a tenant's users.
- **Start Tenant Breach Search**: Queue a background breach search for a tenant (can take up to 24 hours).

### Calendar Permission
- **List Calendar Permissions**: Retrieve calendar permissions for a mailbox.
- **Edit Calendar Permissions**: Add or remove calendar permissions for one or more users.

### Custom Script
- **Save**: Create a custom PowerShell script, or save a new version of one.
- **Execute**: Run a script against a tenant and return its results.
- **List**: List scripts, or every version of one script.
- **Change Setting**: Enable/disable a script or its alerts, or set its result mode.
- **Restore Version**: Roll a script back to an earlier version.
- **Delete**: Delete a script with all its versions and results.

### GitHub
- **List Community Repos**: List the community repositories added to CIPP.
- **List Community Repo Templates**: List templates in those repositories, or read one template file.
- **Manage Community Repo**: Add, update, delete or configure a repository; upload or import templates, baselines and scripts.
- **GitHub Action**: Search GitHub, read files and file trees, list branches or organisations, or create a repository.
- **List Release Notes**: Get CIPP's own release notes.

### Group
- **Create Or Add Group**: Create a security, Microsoft 365, distribution, dynamic or role-assignable group in one or more tenants.
- **Edit Group**: Change group settings and add/remove members and owners.
- **List Groups**: List groups, or the members or owners of one group.

### License
- **Create Or Update Excluded Licenses**: Add, remove or change entries in the excluded licenses list, or restore the defaults.
- **List Licenses**: Retrieve license information for a tenant.

### Report Builder
- **Generate Report**: Generate and store a report from a saved template or from blocks. Returns the new `reportGuid`.
- **Get Report PDF**: Download a generated report as a binary PDF file.
- **Preview PDF**: Render a PDF without saving a report.
- **List Reports** / **List Templates** / **List Branding Presets**
- **Save Template** / **Delete Template** / **Delete Report**

### Tenant
- **Edit Tenant**: Update a tenant's alias and tenant groups.
- **Get Tenant**: Retrieve detailed information about a tenant.
- **List Shared Mailbox Statistics**: Get statistics for shared mailboxes.
- **List Tenants**: Retrieve the managed tenants.

### User
- **Add Guest**: Invite a guest user to a tenant.
- **Add User**: Create a user with licenses, manager, groups and optional scheduling.
- **Edit User**: Change a user's profile, licenses, manager and group memberships.
- **Exec Restore Deleted User**: Restore a deleted user.
- **List All Users**: List users in one tenant or all tenants.
- **List User**: Get one user.
- **List Conditional Access Policies**: List a tenant's Conditional Access policies.
- **List User Counts**: Get user count statistics for a tenant.
- **List User Devices**: Retrieve devices associated with a user.
- **List User Groups**: Show a user's group memberships.
- **Offboard User**: Queue the CIPP offboarding job for one or more users.
- **Universal Search**: Search users, groups, applications or licenses across all tenants.

### Required CIPP permissions

The CIPP API client needs the roles for the endpoints you use. The Tools operations use, among others,
`CIPP.BreachLookup.Read`, `CIPP.Tests.Read`/`ReadWrite` (custom scripts), `CIPP.TemplateLibrary.Read`/`ReadWrite`
and `CIPP.Extension.ReadWrite` (GitHub), and `CIPP.ReportBuilder.Read`/`ReadWrite` (report builder).
GitHub operations also need the GitHub integration configured in CIPP.

## Credentials

To use this node, you'll need to set up OAuth2 credentials with CIPP. Here's how:

1. **Access your CIPP Portal**:
   - Log in to your CIPP instance
   - Navigate to **CIPP** > **Integrations** > **CIPP-API**
   - Create a new integration or use existing API settings

2. **Azure AD Application Setup**:
   - Create an Azure AD application in your tenant
   - Note down the Client ID and Client Secret
   - Configure the application with appropriate API permissions
   - Set up the redirect URIs as required

3. **In n8n**:
   - Create new credentials for "CIPP OAuth2 API"
   - Enter the following information:
     - **Access Token URL**: `https://login.microsoftonline.com/YOUR_TENANT_ID/oauth2/v2.0/token`
     - **API URL**: Your CIPP instance URL (e.g., `https://cippxyz123.azurewebsites.net`)
     - **Scope**: `api://CLIENT_ID/.default` (replace CLIENT_ID with your Azure AD application client ID)
     - **Client ID**: Your Azure AD application client ID
     - **Client Secret**: Your Azure AD application client secret
   - Save the credentials

For detailed setup instructions, refer to the [CIPP API Documentation](https://docs.cipp.app/api-documentation/setup-and-authentication).

## Compatibility

This node is compatible with n8n version 1.0.0 and above.

## Resources

* [n8n community nodes documentation](https://docs.n8n.io/integrations/community-nodes/)
* [CIPP](https://cipp.app/)
* [CIPP Documentation](https://docs.cipp.app/)
* [CIPP GitHub Repository](https://github.com/KelvinTegelaar/CIPP)
* [CIPP API Documentation](https://docs.cipp.app/api-documentation/setup-and-authentication)


