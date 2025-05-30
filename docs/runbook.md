# Runbook platform-advocates-cicd-workshop

## Architecture Overview

Architecture diagram (draw.io or Miro) that shows setup and data flow. Shows upstreams and downstreams.
Can be embedded or linked to.

## References / further Information

<!-- The following are examples, please make sure to update accordingly and point them always directly to the service where possible-->

| Resource          | Item                                                                                                  |
| ----------------- | ----------------------------------------------------------------------------------------------------- |
| Service Catalog   | [prod](https://catalog.services.as24.tech/service/platform-advocates-cicd-workshop)                   |
| Service Endpoints | [prod](https://myservice.services.as24.tech/)                                                         |
| AWS Account       | [as24-account-name](https://as24-sso.awsapps.com/start#/)                                             |
| FiZZ Pipeline     | [Pipeline](https://myfizz.fizz.services.as24.tech/job/fizz-service/job/master/)                       |
| Datadog Dashboard | [Datadog Dashboard A](https://app.datadoghq.eu/), [Datadog Dashboard B](https://app.datadoghq.eu/)    |
| SLO Dashboard     | [Datadog SLO Dashboard](https://app.datadoghq.eu/)                                                    |
| Metrics           | [Cloudwatch](https://eu-west-1.console.aws.amazon.com/cloudwatch/home?region=eu-west-1#metrics:)      |
| Logs              | [Datadog Logs](https://app.datadoghq.eu/logs?query=service%3Amyservice)                               |
| Access            | [Access](#access)                                                                                     |
| Additional Docs   | [Confluence](CHANGEME)                                                                                |
| Related Service 1 | [Sample Service SC](https://catalog.services.as24.tech/)                                              |
| Toggles           | [Toguru Panel (tag: platform-advocates-cicd-workshop)](https://toguru-panel.tools.autoscout24.com/#/) |

## Required tooling

Necessary tools for running commands in the runbook for example `scloud, awscli, jq`

## Access

(parts might be obsolete, if linked above)

- AWS Accounts
- Instance / Debug access instructions (SSH / SSM via UI)
- potential VPN requirements
- where to find credentials

## Known Alarms

Describe all Alarms that are created, include also non critical alarms.

### SampleAlarm

- **Previous occurrences**: [OpsGenie](https://autoscout24.app.opsgenie.com/alert/list?query=jigsaw-a-LatencyAlert*) <!-- Link to alerts in opsgenie -->
- **Description**: This is the extensive description of the alert. Describe potential causes and give context.
- **On call relevant**: yes / no
- **Impact**: What things are broken? How are related services affected. What does that mean for users?
- **Solution**: Steps how to resolve typical issues that cause this alert. For common steps refer to them within the document and don't repeat.
- **Health verification** - how can you verify that the issues is solved and things are back to healthy
- **Further Hints**

## Tips & Tricks

- Sometimes there is a small command / script that can be used to determine things. Add things like that here.
- Things easy to miss (eg requirement on specific subnet, multiple loadbalancers)
- Procedures shared among several Alarms can also be described here and linked to instead of repeating.
