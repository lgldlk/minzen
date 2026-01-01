#!/bin/bash

# 构建前检查脚本 - 在构建前执行各项检查
# 使用方法: ./scripts/precheck.sh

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

warning() {
    echo -e "${YELLOW}⚠${NC} $1"
}

error() {
    echo -e "${RED}✗${NC} $1"
}

# 检查计数器
CHECKS_PASSED=0
CHECKS_FAILED=0
WARNINGS_COUNT=0

# 检查 Node.js 版本
check_node_version() {
    info "检查 Node.js 版本..."

    if ! command -v node &> /dev/null; then
        error "Node.js 未安装"
        ((CHECKS_FAILED++))
        return 1
    fi

    local node_version=$(node -v | sed 's/v//')
    local required_version="18.0.0"

    if [ "$(printf '%s\n' "$required_version" "$node_version" | sort -V | head -n1)" != "$required_version" ]; then
        error "Node.js 版本过低 (当前: $node_version, 需要: >= $required_version)"
        ((CHECKS_FAILED++))
        return 1
    fi

    success "Node.js 版本: $node_version"
    ((CHECKS_PASSED++))
}

# 检查 npm 依赖
check_dependencies() {
    info "检查 npm 依赖..."

    if [ ! -d "node_modules" ]; then
        error "node_modules 不存在，请运行 npm install"
        ((CHECKS_FAILED++))
        return 1
    fi

    # 检查是否有过时的依赖
    if npm outdated &> /dev/null; then
        warning "有可用的依赖更新"
        ((WARNINGS_COUNT++))
    fi

    success "npm 依赖检查通过"
    ((CHECKS_PASSED++))
}

# 检查 Rust 环境
check_rust() {
    info "检查 Rust 环境..."

    if ! command -v cargo &> /dev/null; then
        error "Rust 未安装，请访问 https://rustup.rs/"
        ((CHECKS_FAILED++))
        return 1
    fi

    local rust_version=$(rustc --version | awk '{print $2}')
    success "Rust 版本: $rust_version"
    ((CHECKS_PASSED++))
}

# 运行代码检查
check_linting() {
    info "运行 ESLint 检查..."

    if npm run lint &> /dev/null; then
        success "代码检查通过"
        ((CHECKS_PASSED++))
    else
        error "代码检查失败，请运行 npm run lint 查看详情"
        ((CHECKS_FAILED++))
        return 1
    fi
}

# 检查代码格式
check_formatting() {
    info "检查代码格式..."

    if npm run format:check &> /dev/null; then
        success "代码格式检查通过"
        ((CHECKS_PASSED++))
    else
        error "代码格式不符合规范，请运行 npm run format 修复"
        ((CHECKS_FAILED++))
        return 1
    fi
}

# 运行测试
check_tests() {
    info "运行测试..."

    if npm run test -- --run &> /dev/null; then
        success "所有测试通过"
        ((CHECKS_PASSED++))
    else
        error "测试失败，请运行 npm run test 查看详情"
        ((CHECKS_FAILED++))
        return 1
    fi
}

# 检查 TypeScript 编译
check_typescript() {
    info "检查 TypeScript 编译..."

    if npx tsc --noEmit &> /dev/null; then
        success "TypeScript 编译检查通过"
        ((CHECKS_PASSED++))
    else
        error "TypeScript 编译失败，请运行 tsc --noEmit 查看详情"
        ((CHECKS_FAILED++))
        return 1
    fi
}

# 检查版本一致性
check_version_consistency() {
    info "检查版本一致性..."

    local pkg_version=$(grep '"version"' package.json | head -1 | sed 's/.*"version": "\(.*\)".*/\1/')
    local tauri_version=$(grep '"version"' src-tauri/tauri.conf.json | head -1 | sed 's/.*"version": "\(.*\)".*/\1/')
    local cargo_version=$(grep '^version' src-tauri/Cargo.toml | head -1 | sed 's/version = "\(.*\)"/\1/')

    if [ "$pkg_version" != "$tauri_version" ] || [ "$pkg_version" != "$cargo_version" ]; then
        error "版本号不一致："
        echo "  package.json: $pkg_version"
        echo "  tauri.conf.json: $tauri_version"
        echo "  Cargo.toml: $cargo_version"
        ((CHECKS_FAILED++))
        return 1
    fi

    success "版本号一致: $pkg_version"
    ((CHECKS_PASSED++))
}

# 检查 git 状态（可选）
check_git_status() {
    if ! git rev-parse --git-dir > /dev/null 2>&1; then
        warning "当前目录不是 git 仓库"
        ((WARNINGS_COUNT++))
        return
    fi

    info "检查 git 状态..."

    if ! git diff-index --quiet HEAD --; then
        warning "有未提交的更改"
        ((WARNINGS_COUNT++))
    else
        success "工作目录干净"
        ((CHECKS_PASSED++))
    fi
}

# 检查磁盘空间
check_disk_space() {
    info "检查磁盘空间..."

    if [[ "$OSTYPE" == "darwin"* ]]; then
        local available=$(df -h . | awk 'NR==2 {print $4}')
    else
        local available=$(df -h . | awk 'NR==2 {print $4}')
    fi

    success "可用磁盘空间: $available"
    ((CHECKS_PASSED++))
}

# 显示检查摘要
show_summary() {
    echo ""
    echo "=========================================="
    if [ $CHECKS_FAILED -eq 0 ]; then
        success "预检查完成"
    else
        error "预检查发现问题"
    fi
    echo "=========================================="
    echo ""
    echo "  通过: $CHECKS_PASSED"
    echo "  失败: $CHECKS_FAILED"
    echo "  警告: $WARNINGS_COUNT"
    echo ""

    if [ $CHECKS_FAILED -eq 0 ]; then
        success "可以开始构建！"
        return 0
    else
        error "请修复上述问题后再构建"
        return 1
    fi
}

# 主函数
main() {
    echo ""
    info "=========================================="
    info "  Minzen - 构建前检查"
    info "=========================================="
    echo ""

    # 执行所有检查（使用 || true 避免脚本退出）
    check_node_version || true
    check_rust || true
    check_dependencies || true
    check_version_consistency || true
    check_typescript || true
    check_linting || true
    check_formatting || true
    check_tests || true
    check_git_status || true
    check_disk_space || true

    # 显示摘要并返回适当的退出码
    show_summary
}

main "$@"
