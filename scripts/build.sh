#!/usr/bin/env bash

set -euo pipefail
MYDIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
source "$MYDIR/parameters.sh"
cd "$MYDIR/.."

# Test Infrastructure
yarn --cwd deploy install --frozen-lockfile
yarn --cwd deploy test:ci

# Login to ECRs
aws ecr get-login-password --region "${AWS_REGION}" | docker login --username AWS --password-stdin "${ECR_ACCOUNT_ID}.dkr.ecr.${AWS_REGION}.amazonaws.com"
aws ecr get-login-password --region "${AWS_REGION}" | docker login --username AWS --password-stdin "${BASE_IMAGE_ACCOUNT_ID}.dkr.ecr.${AWS_REGION}.amazonaws.com"

# Test, build and publish container
yarn install --frozen-lockfile
yarn test:ci
yarn build

REGISTRY="${ECR_ACCOUNT_ID}.dkr.ecr.${AWS_REGION}.amazonaws.com"
ECR_REGISTRY=${REGISTRY}/${SERVICE}
CACHE_TO="mode=max,image-manifest=true,oci-mediatypes=true,type=registry,ref=${ECR_REGISTRY}:cache"
CACHE_FROM="type=registry,ref=${ECR_REGISTRY}:cache"

docker buildx build \
  --build-arg FAST_HTTPAUTH \
  --build-arg FAST_EMAIL \
  --platform linux/amd64,linux/arm64 \
  --cache-from="${CACHE_FROM}" \
  --cache-to="${CACHE_TO}" \
  --tag "${SERVICE}:${DOCKER_TAG}" \
  --load \
  .
