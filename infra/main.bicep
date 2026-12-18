targetScope = 'subscription'

param location string = 'centralindia'
param resourceGroupName string = 'rg-azure-learning'
param environmentName string = 'ai200-dev-e151'
param sessionId string = 'e15152ba-9d5e-45ef-8b34-35730d57658e'
param deployedBy string = 'approved-operator'
param createdAt string
param appName string = 'app-ai200-dev-e151'
param planName string = 'asp-ai200-dev-e151'
param registryName string = 'crai200deve151'
param cosmosName string = 'cosmos-ai200-dev-e151'
param vaultName string = 'kv-ai200-dev-e151'
param workspaceName string = 'log-ai200-dev-e151'
param insightsName string = 'appi-ai200-dev-e151'
param identityName string = 'id-ai200-dev-e151'
@description('Optional approved secret-maintenance operator. Empty for the secretless deployment; never give this role to release CI.')
param deployerObjectId string = ''

@allowed(['foundation', 'application'])
param phase string = 'foundation'

@description('SHA-256 digest only, without the sha256: prefix. Required for application deployment.')
@minLength(64)
@maxLength(64)
param imageDigest string = '0000000000000000000000000000000000000000000000000000000000000000'

@description('Public Entra application client ID. Configure its managed-identity federation before application deployment.')
param entraClientId string = ''

var tags = {
  'app-onboard-skill': 'true'
  'app-onboard-session-id': sessionId
  'created-at': createdAt
  'deployed-by': deployedBy
  environment: environmentName
}

resource group 'Microsoft.Resources/resourceGroups@2023-07-01' = {
  name: resourceGroupName
  location: location
  tags: tags
}

module foundation './modules/foundation.bicep' = {
  name: 'study-foundation'
  scope: group
  params: {
    location: location
    tags: tags
    planName: planName
    registryName: registryName
    identityName: identityName
    vaultName: vaultName
    deployerObjectId: deployerObjectId
  }
}

module database './modules/database.bicep' = {
  name: 'study-database'
  scope: group
  params: {
    location: location
    tags: tags
    cosmosName: cosmosName
    runtimePrincipalId: foundation.outputs.principalId
  }
}

module monitoring './modules/monitoring.bicep' = {
  name: 'study-monitoring'
  scope: group
  params: {
    location: location
    tags: tags
    workspaceName: workspaceName
    insightsName: insightsName
  }
}

module application './modules/application.bicep' = if (phase == 'application') {
  name: 'study-application'
  scope: group
  params: {
    location: location
    tags: tags
    appName: appName
    planId: foundation.outputs.planId
    identityId: foundation.outputs.identityId
    identityClientId: foundation.outputs.clientId
    registryServer: foundation.outputs.registryServer
    imageDigest: imageDigest
    cosmosEndpoint: database.outputs.endpoint
    entraClientId: entraClientId
    insightsConnectionString: monitoring.outputs.connectionString
  }
}

output registryServer string = foundation.outputs.registryServer
output runtimeClientId string = foundation.outputs.clientId
output runtimePrincipalId string = foundation.outputs.principalId
output cosmosEndpoint string = database.outputs.endpoint
output applicationUrl string = phase == 'application' ? 'https://${appName}.azurewebsites.net' : ''
