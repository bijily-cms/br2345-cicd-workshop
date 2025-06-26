#!/usr/bin/env bash

set -euo pipefail
MYDIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
source "$MYDIR/parameters.sh"
cd "$MYDIR/.."

echo "Verifying that docker image with tag ${DOCKER_TAG} exists"

IMAGE_META="$( aws ecr batch-get-image --repository-name="$SERVICE" --image-ids=imageTag="$DOCKER_TAG" --query 'images[].imageId.imageTag' --output text )"

if [[ $IMAGE_META == $DOCKER_TAG ]]; then
  echo "Docker image found, starting deployment"

  yarn --cwd deploy install --prod --frozen-lockfile
  yarn --cwd deploy cdk deploy --require-approval never --app ./cdk.out --context dockerTag="${DOCKER_TAG}" --exclusively ${SERVICE}
else
  echo "Docker image not found, skipping deployment"
  exit 1
fi
