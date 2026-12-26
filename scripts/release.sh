#!/bin/bash
# Run after committing a finished release. Never rewrite a remote tag.
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
export PATH="$HOME/.local/bin:$PATH"
repo=Aumddd/Better-Interjections
check_tree() {
  [[ "$(git branch --show-current)" == main && -z "$(git status --porcelain)" ]] || {
    echo '请先在 main 提交版本改动并清理工作区。' >&2
    exit 1
  }
}
check_tree
[[ "$(git remote get-url origin)" == "https://github.com/$repo.git" ]]
[[ "$(gh repo view "$repo" --json visibility --jq .visibility)" == PRIVATE ]]
version=$(node -e '
const v=require("./src/manifest.json").version
if(!/^\d+\.\d+\.\d+$/.test(v) || require("./package.json").version!==v || require("./package-lock.json").version!==v) process.exit(1)
console.log(v)')
tag="v$version"
sha=$(git rev-parse HEAD)
zip="Better-Interjections-$version.zip"
notes=$(awk -v tag="$tag" '/^## / {if (found) exit; found=($2==tag);next} found {print}' CHANGELOG.md)
[[ -n "$notes" ]]
node tests/docs.mjs
node scripts/build-formatter.mjs
node tests/models.mjs
node tests/locales.mjs
node tests/browser.mjs
node tests/api.mjs
check_tree
[[ "$(git rev-parse HEAD)" == "$sha" ]]
git archive --format=zip --output="$zip" HEAD:src LICENSE _locales manifest.json i18n.js marks.css mock.js formatter.js THIRD_PARTY.txt content.js worker.js models.js api.js settings.js settings.html
unzip -tq "$zip"
if git show-ref --verify --quiet "refs/tags/$tag"; then
  [[ "$(git rev-parse "refs/tags/$tag")" == "$sha" ]]
else
  git tag "$tag" "$sha"
fi
git push --atomic origin main "refs/tags/$tag"
gh release create "$tag" "$zip" --repo "$repo" --verify-tag --title "$tag · Better Interjections · 更好的插嘴" --notes "$notes

下载 ${zip}，解压后在 Chrome 扩展管理页加载含 manifest.json 的文件夹，再刷新对应的 AI 对话网页。"
for ref in refs/heads/main "refs/tags/$tag"; do
  [[ "$(git ls-remote origin "$ref" | cut -f1)" == "$sha" ]]
done
digest=$(gh api "repos/$repo/releases/tags/$tag" --jq '.assets[] | select(.state=="uploaded") | .digest')
[[ "$digest" == "sha256:$(shasum -a 256 "$zip" | cut -d' ' -f1)" ]]
echo "$tag 发布校验通过"
