import { Stack, StackProps, CfnOutput } from 'aws-cdk-lib'
import { Construct } from 'constructs'
import {
  GithubActionsBuildRole,
  GithubActionsDeployRole,
} from '@autoscout24/aws-cdk'
export type ServiceProps = {
  serviceName: string
  repoName: string
}
export type GitHubActionRolesStruct = {
  BuildRole: GithubActionsBuildRole
  DeployRole: GithubActionsDeployRole
}
export class GitHubActionRoles extends Stack {
  public readonly buildRole: GithubActionsBuildRole
  public readonly deployRole: GithubActionsDeployRole
  constructor(app: Construct, id: string, props: StackProps & ServiceProps) {
    super(app, id, props)
    // Create the build and deploy roles used by the Github Actions
    this.buildRole = new GithubActionsBuildRole(
      this,
      `${props.repoName}-build-role`,
      {
        repoName: props.repoName,
      },
    )
    this.deployRole = new GithubActionsDeployRole(
      this,
      `${props.repoName}-deploy-role`,
      {
        repoName: props.repoName,
      },
    )
    new CfnOutput(this, 'BuildRoleARN', { value: this.buildRole.role.roleArn })
    new CfnOutput(this, 'DeployRoleARN', {
      value: this.deployRole.role.roleArn,
    })
  }
}
