#!/bin/bash

# 版本管理脚本 - 用于更新应用版本号
# 使用方法: ./scripts/version.sh [major|minor|patch|version]
# 示例: ./scripts/version.sh patch  (0.1.0 -> 0.1.1)
#       ./scripts/version.sh minor  (0.1.0 -> 0.2.0)
#       ./scripts/version.sh major  (0.1.0 -> 1.0.0)
#       ./scripts/version.sh 1.2.3  (直接设置为 1.2.3)

set -e

# 颜色输出
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

info() {
    echo -e "${BLUE}ℹ ${NC}$1"
}

success() {
    echo -e "${GREEN}✓${NC} $1"
}

error() {
    echo -e "${RED}✗${NC} $1"
}

# 获取当前版本
get_current_version() {
    grep '"version"' package.json | head -1 | sed 's/.*"version": "\(.*\)".*/\1/'
}

# 计算新版本
calculate_version() {
    local current=$1
    local bump_type=$2

    IFS='.' read -ra VERSION <<< "$current"
    local major=${VERSION[0]}
    local minor=${VERSION[1]}
    local patch=${VERSION[2]}

    case $bump_type in
        major)
            major=$((major + 1))
            minor=0
            patch=0
            ;;
        minor)
            minor=$((minor + 1))
            patch=0
            ;;
        patch)
            patch=$((patch + 1))
            ;;
        *)
            # 直接使用提供的版本号
            if [[ $bump_type =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]]; then
                echo "$bump_type"
                return
            else
                error "无效的版本格式: $bump_type"
                error "请使用 major, minor, patch 或者 x.y.z 格式"
                exit 1
            fi
            ;;
    esac

    echo "$major.$minor.$patch"
}

# 更新 package.json
update_package_json() {
    local new_version=$1
    info "更新 package.json 版本为 $new_version..."

    # macOS 和 Linux sed 语法不同
    if [[ "$OSTYPE" == "darwin"* ]]; then
        sed -i '' "s/\"version\": \".*\"/\"version\": \"$new_version\"/" package.json
    else
        sed -i "s/\"version\": \".*\"/\"version\": \"$new_version\"/" package.json
    fi

    success "package.json 已更新"
}

# 更新 tauri.conf.json
update_tauri_config() {
    local new_version=$1
    info "更新 tauri.conf.json 版本为 $new_version..."

    if [[ "$OSTYPE" == "darwin"* ]]; then
        sed -i '' "s/\"version\": \".*\"/\"version\": \"$new_version\"/" src-tauri/tauri.conf.json
    else
        sed -i "s/\"version\": \".*\"/\"version\": \"$new_version\"/" src-tauri/tauri.conf.json
    fi

    success "tauri.conf.json 已更新"
}

# 更新 Cargo.toml
update_cargo_toml() {
    local new_version=$1
    info "更新 Cargo.toml 版本为 $new_version..."

    if [[ "$OSTYPE" == "darwin"* ]]; then
        sed -i '' "0,/^version = \".*\"/{s/^version = \".*\"/version = \"$new_version\"/}" src-tauri/Cargo.toml
    else
        sed -i "0,/^version = \".*\"/{s/^version = \".*\"/version = \"$new_version\"/}" src-tauri/Cargo.toml
    fi

    success "Cargo.toml 已更新"
}

# 创建 git tag（可选）
create_git_tag() {
    local version=$1
    local create_tag=${CREATE_TAG:-false}

    if [ "$create_tag" = true ]; then
        if git rev-parse --git-dir > /dev/null 2>&1; then
            info "创建 git tag: v$version"
            git tag -a "v$version" -m "Release v$version"
            success "Git tag 已创建"
            echo ""
            info "使用以下命令推送 tag:"
            echo "  git push origin v$version"
        else
            error "当前目录不是 git 仓库"
        fi
    fi
}

# 显示更改摘要
show_summary() {
    local old_version=$1
    local new_version=$2

    echo ""
    echo "=========================================="
    success "版本更新完成"
    echo "=========================================="
    echo ""
    echo "  旧版本: $old_version"
    echo "  新版本: $new_version"
    echo ""
    echo "已更新的文件:"
    echo "  - package.json"
    echo "  - src-tauri/tauri.conf.json"
    echo "  - src-tauri/Cargo.toml"
    echo ""
}

# 主函数
main() {
    if [ $# -eq 0 ]; then
        error "请提供版本升级类型或版本号"
        echo ""
        echo "使用方法:"
        echo "  $0 [major|minor|patch|version]"
        echo ""
        echo "示例:"
        echo "  $0 patch      # 补丁版本 (0.1.0 -> 0.1.1)"
        echo "  $0 minor      # 次版本 (0.1.0 -> 0.2.0)"
        echo "  $0 major      # 主版本 (0.1.0 -> 1.0.0)"
        echo "  $0 1.2.3      # 直接设置版本号"
        echo ""
        echo "环境变量:"
        echo "  CREATE_TAG=true  # 创建 git tag"
        exit 1
    fi

    local bump_type=$1
    local current_version=$(get_current_version)
    local new_version=$(calculate_version "$current_version" "$bump_type")

    info "当前版本: $current_version"
    info "新版本: $new_version"
    echo ""

    # 更新所有版本文件
    update_package_json "$new_version"
    update_tauri_config "$new_version"
    update_cargo_toml "$new_version"

    # 创建 git tag（如果需要）
    create_git_tag "$new_version"

    # 显示摘要
    show_summary "$current_version" "$new_version"
}

main "$@"
