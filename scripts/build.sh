#!/bin/bash

# 构建脚本 - 用于打包 Tauri 应用
# 使用方法: ./scripts/build.sh [platform]
# platform: all (默认) | macos | windows | linux

set -e

# 颜色输出
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# 打印带颜色的信息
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

# 检查必要的依赖
check_dependencies() {
    info "检查依赖..."

    if ! command -v node &> /dev/null; then
        error "Node.js 未安装，请先安装 Node.js"
        exit 1
    fi

    if ! command -v npm &> /dev/null; then
        error "npm 未安装，请先安装 npm"
        exit 1
    fi

    if ! command -v cargo &> /dev/null; then
        error "Rust 未安装，请先安装 Rust (https://rustup.rs/)"
        exit 1
    fi

    success "所有依赖检查通过"
}

# 清理旧的构建文件
clean_build() {
    info "清理旧的构建文件..."
    rm -rf dist
    rm -rf src-tauri/target/release
    success "清理完成"
}

# 安装依赖
install_dependencies() {
    info "安装 npm 依赖..."
    npm install
    success "npm 依赖安装完成"
}

# 运行测试
run_tests() {
    info "运行测试..."
    npm run test -- --run
    success "测试通过"
}

# 代码检查
run_lint() {
    info "运行代码检查..."
    npm run lint
    npm run format:check
    success "代码检查通过"
}

# 构建前端
build_frontend() {
    info "构建前端..."
    npm run build
    success "前端构建完成"
}

# 构建 Tauri 应用
build_tauri() {
    local platform=$1
    info "构建 Tauri 应用 (平台: $platform)..."

    case $platform in
        macos)
            npm run tauri build -- --target universal-apple-darwin
            ;;
        windows)
            npm run tauri build -- --target x86_64-pc-windows-msvc
            ;;
        linux)
            npm run tauri build -- --target x86_64-unknown-linux-gnu
            ;;
        all|*)
            npm run tauri build
            ;;
    esac

    success "Tauri 应用构建完成"
}

# 显示构建结果
show_results() {
    info "构建产物位置:"
    echo ""

    if [ -d "src-tauri/target/release/bundle" ]; then
        find src-tauri/target/release/bundle -type f \( -name "*.dmg" -o -name "*.app" -o -name "*.exe" -o -name "*.msi" -o -name "*.AppImage" -o -name "*.deb" \) -exec ls -lh {} \;
    else
        warning "未找到构建产物"
    fi

    echo ""
    success "构建完成！"
}

# 主函数
main() {
    local platform=${1:-all}
    local skip_tests=${SKIP_TESTS:-false}
    local skip_lint=${SKIP_LINT:-false}
    local skip_clean=${SKIP_CLEAN:-false}

    echo ""
    info "=========================================="
    info "  Minzen - 应用构建脚本"
    info "=========================================="
    echo ""

    # 检查依赖
    check_dependencies

    # 清理（可选）
    if [ "$skip_clean" = false ]; then
        clean_build
    fi

    # 安装依赖
    install_dependencies

    # 代码检查（可选）
    if [ "$skip_lint" = false ]; then
        run_lint
    fi

    # 运行测试（可选）
    if [ "$skip_tests" = false ]; then
        run_tests
    fi

    # 构建应用
    build_tauri "$platform"

    # 显示结果
    show_results
}

# 执行主函数
main "$@"
