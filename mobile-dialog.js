/**
 * 移动端弹窗组件
 * 替换标准的 alert() 和 confirm() 弹窗
 */

class MobileDialog {
    constructor() {
        this.currentDialog = null;
        this.dialogQueue = [];
        this.isShowing = false;
    }

    /**
     * 显示Alert弹窗
     * @param {string} message - 消息内容
     * @param {string} title - 标题（可选）
     * @param {function} callback - 回调函数（可选）
     */
    alert(message, title = '提示', callback = null) {
        return new Promise((resolve) => {
            const dialogConfig = {
                type: 'alert',
                title: title,
                message: message,
                callback: callback,
                resolve: resolve
            };
            
            this.showDialog(dialogConfig);
        });
    }

    /**
     * 显示Confirm弹窗
     * @param {string} message - 消息内容
     * @param {string} title - 标题（可选）
     * @param {function} callback - 回调函数（可选）
     */
    confirm(message, title = '提示', callback = null) {
        return new Promise((resolve) => {
            const dialogConfig = {
                type: 'confirm',
                title: title,
                message: message,
                callback: callback,
                resolve: resolve
            };
            
            this.showDialog(dialogConfig);
        });
    }

    /**
     * 显示弹窗
     * @param {object} config - 弹窗配置
     */
    showDialog(config) {
        if (this.isShowing) {
            this.dialogQueue.push(config);
            return;
        }

        this.isShowing = true;
        this.createDialog(config);
    }

    /**
     * 创建弹窗DOM
     * @param {object} config - 弹窗配置
     */
    createDialog(config) {
        // 创建弹窗容器
        const overlay = document.createElement('div');
        overlay.className = 'mobile-dialog-overlay';
        
        // 创建弹窗内容
        const dialog = document.createElement('div');
        dialog.className = 'mobile-dialog';
        
        // 弹窗HTML结构
        dialog.innerHTML = `
            <div class="mobile-dialog-header">
                <h3 class="mobile-dialog-title">${config.title}</h3>
            </div>
            <div class="mobile-dialog-body">
                <p class="mobile-dialog-message">${config.message}</p>
            </div>
            <div class="mobile-dialog-footer">
                ${config.type === 'confirm' ? 
                    '<button class="mobile-dialog-btn mobile-dialog-btn-cancel">取消</button>' : ''
                }
                <button class="mobile-dialog-btn mobile-dialog-btn-confirm">确定</button>
            </div>
        `;

        overlay.appendChild(dialog);
        document.body.appendChild(overlay);
        
        this.currentDialog = overlay;
        
        // 添加动画效果
        requestAnimationFrame(() => {
            overlay.classList.add('mobile-dialog-show');
        });

        // 绑定事件
        this.bindEvents(config);
    }

    /**
     * 绑定弹窗事件
     * @param {object} config - 弹窗配置
     */
    bindEvents(config) {
        const overlay = this.currentDialog;
        const confirmBtn = overlay.querySelector('.mobile-dialog-btn-confirm');
        const cancelBtn = overlay.querySelector('.mobile-dialog-btn-cancel');

        // 确定按钮事件
        confirmBtn.addEventListener('click', () => {
            this.closeDialog(true, config);
        });

        // 取消按钮事件（仅confirm类型）
        if (cancelBtn) {
            cancelBtn.addEventListener('click', () => {
                this.closeDialog(false, config);
            });
        }

        // 点击遮罩层关闭（仅alert类型）
        if (config.type === 'alert') {
            overlay.addEventListener('click', (e) => {
                if (e.target === overlay) {
                    this.closeDialog(true, config);
                }
            });
        }
    }

    /**
     * 关闭弹窗
     * @param {boolean} result - 结果（true=确定，false=取消）
     * @param {object} config - 弹窗配置
     */
    closeDialog(result, config) {
        if (!this.currentDialog) return;

        const overlay = this.currentDialog;
        
        // 添加关闭动画
        overlay.classList.add('mobile-dialog-hide');
        
        setTimeout(() => {
            // 移除DOM
            if (overlay.parentNode) {
                overlay.parentNode.removeChild(overlay);
            }
            
            this.currentDialog = null;
            this.isShowing = false;
            
            // 执行回调
            if (config.callback) {
                config.callback(result);
            }
            
            // 执行Promise resolve
            if (config.resolve) {
                config.resolve(result);
            }
            
            // 处理队列中的下一个弹窗
            this.processQueue();
            
        }, 300); // 动画时长
    }

    /**
     * 处理弹窗队列
     */
    processQueue() {
        if (this.dialogQueue.length > 0) {
            const nextConfig = this.dialogQueue.shift();
            setTimeout(() => {
                this.showDialog(nextConfig);
            }, 100);
        }
    }

    /**
     * 添加样式到页面
     */
    injectStyles() {
        if (document.getElementById('mobile-dialog-styles')) {
            return; // 样式已存在
        }

        const style = document.createElement('style');
        style.id = 'mobile-dialog-styles';
        style.textContent = `
            .mobile-dialog-overlay {
                position: fixed;
                top: 0;
                left: 0;
                right: 0;
                bottom: 0;
                background-color: rgba(0, 0, 0, 0.5);
                z-index: 9999;
                display: flex;
                align-items: center;
                justify-content: center;
                padding: 20px;
                opacity: 0;
                transition: opacity 0.3s ease;
            }

            .mobile-dialog-overlay.mobile-dialog-show {
                opacity: 1;
            }

            .mobile-dialog-overlay.mobile-dialog-hide {
                opacity: 0;
            }

            .mobile-dialog {
                background: white;
                border-radius: 12px;
                max-width: 300px;
                width: 100%;
                box-shadow: 0 8px 32px rgba(0, 0, 0, 0.15);
                transform: scale(0.9) translateY(20px);
                transition: transform 0.3s ease;
                overflow: hidden;
            }

            .mobile-dialog-show .mobile-dialog {
                transform: scale(1) translateY(0);
            }

            .mobile-dialog-hide .mobile-dialog {
                transform: scale(0.9) translateY(20px);
            }

            .mobile-dialog-header {
                padding: 20px 20px 10px 20px;
                text-align: center;
                border-bottom: 1px solid rgba(0, 0, 0, 0.05);
            }

            .mobile-dialog-title {
                margin: 0;
                font-size: 16px;
                font-weight: 600;
                color: #1c1c1e;
                font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
            }

            .mobile-dialog-body {
                padding: 20px;
                text-align: center;
            }

            .mobile-dialog-message {
                margin: 0;
                font-size: 14px;
                line-height: 1.5;
                color: #666;
                font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
            }

            .mobile-dialog-footer {
                display: flex;
                border-top: 1px solid rgba(0, 0, 0, 0.05);
            }

            .mobile-dialog-btn {
                flex: 1;
                padding: 15px 20px;
                border: none;
                background: none;
                font-size: 16px;
                font-weight: 500;
                cursor: pointer;
                transition: background-color 0.2s ease;
                font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
            }

            .mobile-dialog-btn:not(:last-child) {
                border-right: 1px solid rgba(0, 0, 0, 0.05);
            }

            .mobile-dialog-btn-cancel {
                color: #666;
            }

            .mobile-dialog-btn-cancel:hover {
                background-color: rgba(0, 0, 0, 0.05);
            }

            .mobile-dialog-btn-confirm {
                color: #007AFF;
            }

            .mobile-dialog-btn-confirm:hover {
                background-color: rgba(0, 122, 255, 0.05);
            }

            .mobile-dialog-btn:active {
                background-color: rgba(0, 0, 0, 0.1);
            }

            /* 适配小屏幕 */
            @media (max-width: 480px) {
                .mobile-dialog {
                    max-width: calc(100vw - 40px);
                    margin: 0 20px;
                }
            }
        `;
        
        document.head.appendChild(style);
    }
}

// 创建全局实例
const mobileDialog = new MobileDialog();

// 注入样式
document.addEventListener('DOMContentLoaded', () => {
    mobileDialog.injectStyles();
});

// 如果DOM已经加载完成，立即注入样式
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        mobileDialog.injectStyles();
    });
} else {
    mobileDialog.injectStyles();
}

// 导出全局函数，替换原生alert和confirm
window.mobileAlert = (message, title) => mobileDialog.alert(message, title);
window.mobileConfirm = (message, title) => mobileDialog.confirm(message, title);

// 可选：完全替换原生alert和confirm（谨慎使用）
// window.alert = (message) => mobileDialog.alert(message);
// window.confirm = (message) => mobileDialog.confirm(message); 