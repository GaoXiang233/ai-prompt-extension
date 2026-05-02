// 保存的提示词页面主控制脚本

// 主题管理器
class ThemeManager {
  constructor() {
    this.currentTheme = localStorage.getItem('theme') || 'dark';
    this.themeToggleBtn = null;
  }

  init() {
    // 应用保存的主题
    this.applyTheme(this.currentTheme);
    
    // 绑定主题切换按钮事件
    this.themeToggleBtn = document.getElementById('themeToggle');
    if (this.themeToggleBtn) {
      this.themeToggleBtn.addEventListener('click', () => this.toggleTheme());
    }
  }

  applyTheme(theme) {
    if (theme === 'dark') {
      document.documentElement.setAttribute('data-theme', 'dark');
    } else {
      document.documentElement.removeAttribute('data-theme');
    }
    this.currentTheme = theme;
    localStorage.setItem('theme', theme);
  }

  toggleTheme() {
    const newTheme = this.currentTheme === 'light' ? 'dark' : 'light';
    this.applyTheme(newTheme);
  }

  getCurrentTheme() {
    return this.currentTheme;
  }
}

// 创建主题管理器实例
const themeManager = new ThemeManager();

// 搜索和筛选管理器
class SearchFilterManager {
  constructor() {
    this.searchKeyword = '';
    this.categoryFilter = 'all';
    this.sortBy = 'newest';
    this.selectedItems = new Set();
    this.isBatchMode = false;
  }

  init() {
    this.bindEvents();
  }

  bindEvents() {
    // 搜索输入
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        this.searchKeyword = e.target.value.toLowerCase();
        this.applyFilters();
      });
    }

    // 清空搜索按钮
    const clearSearchBtn = document.getElementById('clearSearchBtn');
    if (clearSearchBtn) {
      clearSearchBtn.addEventListener('click', () => {
        this.clearSearch();
      });
    }

    // 分类筛选
    const categoryFilter = document.getElementById('categoryFilter');
    if (categoryFilter) {
      categoryFilter.addEventListener('change', (e) => {
        this.categoryFilter = e.target.value;
        this.applyFilters();
      });
    }

    // 排序
    const sortBy = document.getElementById('sortBy');
    if (sortBy) {
      sortBy.addEventListener('change', (e) => {
        this.sortBy = e.target.value;
        this.applyFilters();
      });
    }

    // 批量删除按钮
    const batchDeleteBtn = document.getElementById('batchDeleteBtn');
    if (batchDeleteBtn) {
      batchDeleteBtn.addEventListener('click', () => {
        this.startBatchMode();
      });
    }

    // 取消批量删除按钮
    const cancelBatchBtn = document.getElementById('cancelBatchDeleteBtn');
    if (cancelBatchBtn) {
      cancelBatchBtn.addEventListener('click', () => {
        this.cancelBatchMode();
      });
    }

    // 确认删除按钮
    const confirmDeleteBtn = document.getElementById('confirmDeleteBtn');
    if (confirmDeleteBtn) {
      confirmDeleteBtn.addEventListener('click', () => {
        this.confirmBatchDelete();
      });
    }

    // 全选复选框
    const selectAllCheckbox = document.getElementById('selectAllCheckbox');
    if (selectAllCheckbox) {
      selectAllCheckbox.addEventListener('change', (e) => {
        this.toggleSelectAll(e.target.checked);
      });
    }
  }

  clearSearch() {
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
      searchInput.value = '';
    }
    this.searchKeyword = '';
    this.applyFilters();
  }

  applyFilters() {
    if (!window.savedPromptsManager) return;

    let prompts = window.savedPromptsManager.getAllPrompts();

    // 应用搜索关键词
    if (this.searchKeyword) {
      prompts = prompts.filter(prompt => {
        const contentMatch = prompt.content.toLowerCase().includes(this.searchKeyword);
        const tagsMatch = prompt.activeTags && prompt.activeTags.some(tag => 
          tag.toLowerCase().includes(this.searchKeyword)
        );
        return contentMatch || tagsMatch;
      });
    }

    // 应用分类筛选
    if (this.categoryFilter !== 'all') {
      prompts = prompts.filter(prompt => prompt.mediaType === this.categoryFilter);
    }

    // 应用排序
    if (this.sortBy === 'newest') {
      prompts.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    } else {
      prompts.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
    }

    // 显示筛选后的结果
    this.displayFilteredPrompts(prompts);
  }

  displayFilteredPrompts(prompts) {
    const promptsList = document.getElementById('promptsList');
    const emptyState = document.getElementById('emptyState');
    const noResultsState = document.getElementById('noResultsState');
    const promptsTitle = document.getElementById('promptsTitle');
    const promptsListContainer = document.querySelector('.prompts-list-container');
    const batchDeleteBtn = document.getElementById('batchDeleteBtn');

    // 更新标题中的总条数
    if (promptsTitle) {
      const totalCount = window.savedPromptsManager ? window.savedPromptsManager.getCount() : 0;
      if (this.searchKeyword || this.categoryFilter !== 'all') {
        promptsTitle.textContent = `搜索结果 (${prompts.length}) / 总计 (${totalCount})`;
      } else {
        promptsTitle.textContent = `我的提示词 (${totalCount})`;
      }
    }

    // 更新批量删除按钮状态
    if (batchDeleteBtn) {
      batchDeleteBtn.disabled = prompts.length === 0;
    }

    // 检查是否有搜索条件但无结果
    const hasSearchCondition = this.searchKeyword || this.categoryFilter !== 'all';
    const totalCount = window.savedPromptsManager ? window.savedPromptsManager.getCount() : 0;

    if (prompts.length === 0) {
      // 隐藏列表
      if (promptsList) {
        promptsList.style.display = 'none';
        promptsList.innerHTML = '';
      }

      // 隐藏全选容器
      const selectAllContainer = document.getElementById('selectAllContainer');
      if (selectAllContainer) {
        selectAllContainer.style.display = 'none';
      }

      if (hasSearchCondition) {
        // 显示搜索无结果状态
        if (noResultsState) noResultsState.style.display = 'block';
        if (emptyState) emptyState.style.display = 'none';
      } else {
        // 显示空状态
        if (emptyState) emptyState.style.display = 'block';
        if (noResultsState) noResultsState.style.display = 'none';
      }

      // 确保容器高度适应空状态
      if (promptsListContainer) {
        promptsListContainer.classList.add('empty-state-active');
        promptsListContainer.style.minHeight = 'auto';
      }
    } else {
      // 显示提示词列表
      if (emptyState) emptyState.style.display = 'none';
      if (noResultsState) noResultsState.style.display = 'none';
      
      if (promptsList) {
        promptsList.style.display = 'block';
        this.renderPromptsList(prompts);
      }

      // 显示全选容器（如果在批量模式下）
      const selectAllContainer = document.getElementById('selectAllContainer');
      if (selectAllContainer && this.isBatchMode) {
        selectAllContainer.style.display = 'block';
      }

      // 恢复容器高度
      if (promptsListContainer) {
        promptsListContainer.classList.remove('empty-state-active');
        promptsListContainer.style.minHeight = '';
      }
    }

    // 强制页面重新布局
    setTimeout(() => {
      document.body.offsetHeight;
      window.dispatchEvent(new Event('resize'));
    }, 100);
  }

  renderPromptsList(prompts) {
    const promptsList = document.getElementById('promptsList');
    if (!promptsList) return;

    promptsList.innerHTML = '';

    prompts.forEach(prompt => {
      const promptItem = this.createPromptItem(prompt);
      promptsList.appendChild(promptItem);
    });
  }

  createPromptItem(prompt) {
    const item = document.createElement('div');
    item.className = 'prompt-item';
    item.setAttribute('data-id', prompt.id);

    // 如果在批量模式下，添加选中样式
    if (this.isBatchMode && this.selectedItems.has(prompt.id)) {
      item.classList.add('selected');
    }

    // 格式化时间
    const createdDate = new Date(prompt.createdAt);
    const formattedDate = createdDate.toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });

    // 生成标签HTML
    const tagsHtml = prompt.activeTags && prompt.activeTags.length > 0
      ? prompt.activeTags.map(tag => `<span class="prompt-tag">${tag}</span>`).join('')
      : '<span class="no-tags">无标签</span>';

    // 媒体类型图标
    const mediaTypeIcon = prompt.mediaType === 'video' ? 
      '<img src="../images/film.png" alt="视频" class="media-type-icon" title="视频提示词">' : 
      '<img src="../images/picture.png" alt="图片" class="media-type-icon" title="图片提示词">';

    // 复选框HTML（批量模式下显示）
    const checkboxHtml = this.isBatchMode ? `
      <label class="checkbox-container item-checkbox">
        <input type="checkbox" class="checkbox-input prompt-checkbox" data-id="${prompt.id}" 
          ${this.selectedItems.has(prompt.id) ? 'checked' : ''}>
        <span class="checkmark"></span>
      </label>
    ` : '';

    item.innerHTML = `
      ${checkboxHtml}
      <div class="prompt-item-content">
        <div class="prompt-header">
          <div class="prompt-meta">
            <span class="media-type">${mediaTypeIcon}</span>
            <span class="prompt-date">${formattedDate}</span>
          </div>
          <div class="prompt-actions">
            <img src="../images/copy.png" alt="复制" class="action-icon copy-btn" title="复制内容" data-id="${prompt.id}">
            <img src="../images/customization.png" alt="填充" class="action-icon fill-btn" title="填充到首页" data-id="${prompt.id}">
            <img src="../images/edit.png" alt="编辑" class="action-icon edit-btn" title="编辑" data-id="${prompt.id}">
            <img src="../images/delete.png" alt="删除" class="action-icon delete-btn" title="删除" data-id="${prompt.id}">
          </div>
        </div>
        <div class="prompt-content">
          <div class="prompt-full-text">${this.formatPromptContent(prompt.htmlContent || prompt.content)}</div>
        </div>
        <div class="prompt-tags">
          ${tagsHtml}
        </div>
      </div>
    `;

    // 绑定事件
    this.bindPromptItemEvents(item, prompt);

    return item;
  }

  formatPromptContent(content) {
    if (!content) return '';

    // 如果已经是HTML内容，直接返回
    if (content.includes('<') && content.includes('>')) {
      return content;
    }

    // 将换行符转换为<br>标签，保留分段格式
    return content.replace(/\n\n/g, '</p><p>').replace(/\n/g, '<br>').replace(/^(.+)$/, '<p>$1</p>');
  }

  bindPromptItemEvents(item, prompt) {
    // 点击提示词项目（批量模式下切换选中）
    item.addEventListener('click', (e) => {
      // 如果点击的是操作按钮，不处理选中
      if (e.target.closest('.action-icon') || e.target.closest('.checkbox-container')) {
        return;
      }

      if (this.isBatchMode) {
        this.toggleItemSelection(prompt.id);
      }
    });

    // 复选框事件
    const checkbox = item.querySelector('.prompt-checkbox');
    if (checkbox) {
      checkbox.addEventListener('change', (e) => {
        e.stopPropagation();
        if (e.target.checked) {
          this.selectedItems.add(prompt.id);
          item.classList.add('selected');
        } else {
          this.selectedItems.delete(prompt.id);
          item.classList.remove('selected');
        }
        this.updateSelectedCount();
        this.updateSelectAllState();
      });
    }

    // 复制按钮事件
    const copyBtn = item.querySelector('.copy-btn');
    if (copyBtn) {
      copyBtn.addEventListener('click', function(e) {
        e.stopPropagation();
        copyPromptContent(prompt);
      });
    }

    // 填充按钮事件
    const fillBtn = item.querySelector('.fill-btn');
    if (fillBtn) {
      fillBtn.addEventListener('click', function(e) {
        e.stopPropagation();
        fillPromptToHome(prompt);
      });
    }

    // 编辑按钮事件
    const editBtn = item.querySelector('.edit-btn');
    if (editBtn) {
      editBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.editPrompt(prompt);
      });
    }

    // 删除按钮事件
    const deleteBtn = item.querySelector('.delete-btn');
    if (deleteBtn) {
      deleteBtn.addEventListener('click', function(e) {
        e.stopPropagation();
        deletePrompt(prompt.id, item);
      });
    }
  }

  editPrompt(prompt) {
    // 创建编辑对话框
    showEditDialog(prompt, (updatedContent) => {
      if (window.savedPromptsManager) {
        const success = window.savedPromptsManager.updatePrompt(prompt.id, {
          content: updatedContent,
          htmlContent: updatedContent
        });
        
        if (success) {
          showToast('更新成功！', 'success');
          this.applyFilters();
        } else {
          showToast('更新失败，请重试', 'error');
        }
      }
    });
  }

  startBatchMode() {
    this.isBatchMode = true;
    this.selectedItems.clear();

    // 显示批量模式UI
    const batchDeleteBtn = document.getElementById('batchDeleteBtn');
    const cancelBatchBtn = document.getElementById('cancelBatchDeleteBtn');
    const confirmDeleteBtn = document.getElementById('confirmDeleteBtn');
    const selectAllContainer = document.getElementById('selectAllContainer');

    if (batchDeleteBtn) batchDeleteBtn.style.display = 'none';
    if (cancelBatchBtn) cancelBatchBtn.style.display = 'inline-block';
    if (confirmDeleteBtn) confirmDeleteBtn.style.display = 'inline-block';
    if (selectAllContainer) selectAllContainer.style.display = 'block';

    // 重新渲染列表以显示复选框
    this.applyFilters();
  }

  cancelBatchMode() {
    this.isBatchMode = false;
    this.selectedItems.clear();

    // 隐藏批量模式UI
    const batchDeleteBtn = document.getElementById('batchDeleteBtn');
    const cancelBatchBtn = document.getElementById('cancelBatchDeleteBtn');
    const confirmDeleteBtn = document.getElementById('confirmDeleteBtn');
    const selectAllContainer = document.getElementById('selectAllContainer');

    if (batchDeleteBtn) batchDeleteBtn.style.display = 'inline-block';
    if (cancelBatchBtn) cancelBatchBtn.style.display = 'none';
    if (confirmDeleteBtn) confirmDeleteBtn.style.display = 'none';
    if (selectAllContainer) selectAllContainer.style.display = 'none';

    // 更新选中计数
    this.updateSelectedCount();

    // 重新渲染列表以隐藏复选框
    this.applyFilters();
  }

  toggleItemSelection(itemId) {
    const item = document.querySelector(`.prompt-item[data-id="${itemId}"]`);
    const checkbox = item ? item.querySelector('.prompt-checkbox') : null;

    if (this.selectedItems.has(itemId)) {
      this.selectedItems.delete(itemId);
      if (item) item.classList.remove('selected');
      if (checkbox) checkbox.checked = false;
    } else {
      this.selectedItems.add(itemId);
      if (item) item.classList.add('selected');
      if (checkbox) checkbox.checked = true;
    }

    this.updateSelectedCount();
    this.updateSelectAllState();
  }

  toggleSelectAll(checked) {
    const promptsList = document.getElementById('promptsList');
    if (!promptsList) return;

    const promptItems = promptsList.querySelectorAll('.prompt-item');
    
    if (checked) {
      // 全选
      promptItems.forEach(item => {
        const itemId = item.getAttribute('data-id');
        this.selectedItems.add(itemId);
        item.classList.add('selected');
        
        const checkbox = item.querySelector('.prompt-checkbox');
        if (checkbox) checkbox.checked = true;
      });
    } else {
      // 取消全选
      promptItems.forEach(item => {
        const itemId = item.getAttribute('data-id');
        this.selectedItems.delete(itemId);
        item.classList.remove('selected');
        
        const checkbox = item.querySelector('.prompt-checkbox');
        if (checkbox) checkbox.checked = false;
      });
    }

    this.updateSelectedCount();
  }

  updateSelectAllState() {
    const selectAllCheckbox = document.getElementById('selectAllCheckbox');
    const promptsList = document.getElementById('promptsList');
    
    if (!selectAllCheckbox || !promptsList) return;

    const promptItems = promptsList.querySelectorAll('.prompt-item');
    const totalItems = promptItems.length;
    
    if (totalItems === 0) {
      selectAllCheckbox.checked = false;
      selectAllCheckbox.indeterminate = false;
      return;
    }

    const selectedCount = Array.from(promptItems).filter(item => 
      this.selectedItems.has(item.getAttribute('data-id'))
    ).length;

    if (selectedCount === 0) {
      selectAllCheckbox.checked = false;
      selectAllCheckbox.indeterminate = false;
    } else if (selectedCount === totalItems) {
      selectAllCheckbox.checked = true;
      selectAllCheckbox.indeterminate = false;
    } else {
      selectAllCheckbox.checked = false;
      selectAllCheckbox.indeterminate = true;
    }
  }

  updateSelectedCount() {
    const selectedCount = document.getElementById('selectedCount');
    const confirmDeleteBtn = document.getElementById('confirmDeleteBtn');

    if (selectedCount) {
      if (this.selectedItems.size > 0) {
        selectedCount.textContent = `(${this.selectedItems.size})`;
        selectedCount.style.display = 'inline';
      } else {
        selectedCount.style.display = 'none';
      }
    }

    if (confirmDeleteBtn) {
      confirmDeleteBtn.disabled = this.selectedItems.size === 0;
    }
  }

  confirmBatchDelete() {
    if (this.selectedItems.size === 0) {
      showToast('请先选择要删除的提示词', 'warning');
      return;
    }

    showConfirmDialog(
      `确定要删除选中的 ${this.selectedItems.size} 条提示词吗？此操作不可撤销。`,
      () => {
        // 执行删除
        if (window.savedPromptsManager) {
          let successCount = 0;
          this.selectedItems.forEach(id => {
            if (window.savedPromptsManager.deletePrompt(id)) {
              successCount++;
            }
          });

          if (successCount > 0) {
            showToast(`成功删除 ${successCount} 条提示词`, 'success');
          }

          // 取消批量模式并刷新列表
          this.cancelBatchMode();
          this.applyFilters();
        }
      },
      () => {
        // 用户取消，不执行任何操作
      }
    );
  }
}

// 创建搜索筛选管理器实例
const searchFilterManager = new SearchFilterManager();

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', function() {
  // 初始化主题管理器
  themeManager.init();

  // 初始化搜索筛选管理器
  searchFilterManager.init();

  // 绑定返回首页按钮事件
  const backToHomeBtn = document.getElementById('backToHome');
  if (backToHomeBtn) {
    backToHomeBtn.addEventListener('click', () => {
      window.location.href = 'index.html';
    });
  }

  // 绑定去首页创建按钮事件
  const goToHomeBtn = document.getElementById('goToHome');
  if (goToHomeBtn) {
    goToHomeBtn.addEventListener('click', () => {
      window.location.href = 'index.html';
    });
  }

  // 确保SavedPromptsManager已加载，如果没有则等待
  if (window.savedPromptsManager) {
    searchFilterManager.applyFilters();
  } else {
    // 等待模块加载完成
    setTimeout(() => {
      if (window.savedPromptsManager) {
        searchFilterManager.applyFilters();
      } else {
        // 显示错误状态
        showErrorState();
      }
    }, 100);
  }
});

// 加载并显示保存的提示词（保持向后兼容）
async function loadAndDisplayPrompts(offlineMode = false) {
  try {
    // 检查SavedPromptsManager是否可用
    if (!window.savedPromptsManager) {
      showErrorState('module');
      return;
    }

    // 使用搜索筛选管理器应用筛选
    searchFilterManager.applyFilters();

  } catch (error) {
    showErrorState('module');
  }
}

// 显示提示词列表（保持向后兼容）
function displayPrompts(prompts) {
  searchFilterManager.displayFilteredPrompts(prompts);
}

// 格式化提示词内容（保持向后兼容）
function formatPromptContent(content) {
  return searchFilterManager.formatPromptContent(content);
}

// 渲染提示词列表（保持向后兼容）
function renderPromptsList(prompts) {
  searchFilterManager.renderPromptsList(prompts);
}

// 创建单个提示词项目（保持向后兼容）
function createPromptItem(prompt) {
  return searchFilterManager.createPromptItem(prompt);
}

// 绑定提示词项目事件（保持向后兼容）
function bindPromptItemEvents(item, prompt) {
  searchFilterManager.bindPromptItemEvents(item, prompt);
}

// 复制提示词内容
function copyPromptContent(prompt) {
  const textToCopy = prompt.content;

  if (!textToCopy) {
    showToast('内容为空，无法复制', 'warning');
    return;
  }

  // 优先使用现代的 Clipboard API
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(textToCopy).then(() => {
      showToast('复制成功！', 'success');
    }).catch(err => {
      // 如果 Clipboard API 失败，回退到传统方法
      fallbackCopyTextToClipboard(textToCopy);
    });
  } else {
    // 回退到传统的复制方法
    fallbackCopyTextToClipboard(textToCopy);
  }
}

// 填充提示词到首页
function fillPromptToHome(prompt) {
  const textToFill = prompt.content;

  if (!textToFill) {
    showToast('内容为空，无法填充', 'warning');
    return;
  }

  // 使用chrome.storage.local保存待填充的提示词
  try {
    if (chrome && chrome.storage && chrome.storage.local) {
      chrome.storage.local.set({
        pendingPrompt: textToFill,
        pendingPromptMediaType: prompt.mediaType || 'image',
        pendingPromptTags: prompt.activeTags || []
      }, function() {
        // 跳转到首页
        window.location.href = 'index.html';
      });
    } else {
      // 如果chrome.storage不可用，使用localStorage作为回退
      localStorage.setItem('pendingPrompt', textToFill);
      localStorage.setItem('pendingPromptMediaType', prompt.mediaType || 'image');
      localStorage.setItem('pendingPromptTags', JSON.stringify(prompt.activeTags || []));
      // 跳转到首页
      window.location.href = 'index.html';
    }
  } catch (err) {
    showToast('填充失败，请手动复制', 'error');
    console.error('Fill to home error:', err);
  }
}

// 传统的复制方法（回退方案）
function fallbackCopyTextToClipboard(text) {
  // 创建临时textarea元素，设置样式避免影响页面布局
  const textarea = document.createElement('textarea');
  textarea.value = text;

  // 设置样式使其不影响页面布局和滚动条
  textarea.style.position = 'fixed';
  textarea.style.left = '-9999px';
  textarea.style.top = '-9999px';
  textarea.style.opacity = '0';
  textarea.style.pointerEvents = 'none';
  textarea.style.zIndex = '-1';

  document.body.appendChild(textarea);

  // 选择文本并复制
  textarea.focus();
  textarea.select();

  try {
    const successful = document.execCommand('copy');
    if (successful) {
      showToast('复制成功！', 'success');
    } else {
      showToast('复制失败，请手动复制', 'warning');
    }
  } catch (err) {
    showToast('复制失败，请手动复制', 'warning');
  }

  // 移除临时元素
  document.body.removeChild(textarea);
}

// 删除提示词
function deletePrompt(promptId, itemElement) {
  // 创建确认对话框
  showConfirmDialog('确定要删除这条提示词吗？此操作不可撤销。',
    // 确认回调
    () => {
      if (!window.savedPromptsManager) {
        showToast('删除失败：管理器未初始化', 'error');
        return;
      }

      const success = window.savedPromptsManager.deletePrompt(promptId);

      if (success) {
        // 添加删除动画
        itemElement.classList.add('deleting');

        // 动画结束后移除元素并刷新列表
        setTimeout(() => {
          searchFilterManager.applyFilters();
          showToast('删除成功！', 'success');

          // 额外延迟确保DOM完全更新后再触发布局调整
          setTimeout(() => {
            // 强制重新计算页面布局
            document.body.offsetHeight;
            // 触发resize事件
            window.dispatchEvent(new Event('resize'));
            // 强制重新渲染页面
            document.documentElement.style.display = 'none';
            document.documentElement.offsetHeight;
            document.documentElement.style.display = '';

            // 额外的页脚重新定位
            const footerContainer = document.getElementById('footer-container');
            if (footerContainer) {
              footerContainer.style.display = 'none';
              footerContainer.offsetHeight;
              footerContainer.style.display = '';
            }
          }, 150);
        }, 300);
      } else {
        showToast('删除失败，请重试', 'error');
      }
    },
    // 取消回调
    () => {
      // 用户取消删除，不执行任何操作
    }
  );
}

// 显示编辑对话框
function showEditDialog(prompt, onSave) {
  // 移除已存在的对话框
  const existingDialog = document.querySelector('.edit-dialog-container');
  if (existingDialog) {
    existingDialog.remove();
  }

  // 创建对话框容器
  const dialogContainer = document.createElement('div');
  dialogContainer.className = 'edit-dialog-container';

  // 创建对话框
  const dialog = document.createElement('div');
  dialog.className = 'edit-dialog';

  // 创建标题
  const titleElement = document.createElement('div');
  titleElement.className = 'edit-dialog-title';
  titleElement.textContent = '编辑提示词';

  // 创建文本区域
  const textareaElement = document.createElement('textarea');
  textareaElement.className = 'edit-textarea';
  textareaElement.value = prompt.content;
  textareaElement.placeholder = '请输入提示词内容...';
  textareaElement.rows = 10;

  // 创建按钮容器
  const buttonContainer = document.createElement('div');
  buttonContainer.className = 'edit-buttons';

  // 创建保存按钮
  const saveButton = document.createElement('button');
  saveButton.className = 'edit-button edit-save';
  saveButton.textContent = '保存';

  // 创建取消按钮
  const cancelButton = document.createElement('button');
  cancelButton.className = 'edit-button edit-cancel';
  cancelButton.textContent = '取消';

  // 组装对话框
  buttonContainer.appendChild(cancelButton);
  buttonContainer.appendChild(saveButton);
  dialog.appendChild(titleElement);
  dialog.appendChild(textareaElement);
  dialog.appendChild(buttonContainer);
  dialogContainer.appendChild(dialog);

  // 添加到页面
  document.body.appendChild(dialogContainer);

  // 聚焦到文本区域
  setTimeout(() => {
    textareaElement.focus();
  }, 10);

  // 显示动画
  setTimeout(() => {
    dialogContainer.classList.add('show');
  }, 10);

  // 绑定按钮事件
  saveButton.addEventListener('click', () => {
    const updatedContent = textareaElement.value.trim();
    if (!updatedContent) {
      showToast('提示词内容不能为空', 'warning');
      return;
    }
    dialogContainer.remove();
    if (onSave) onSave(updatedContent);
  });

  cancelButton.addEventListener('click', () => {
    dialogContainer.remove();
  });

  // 点击对话框外部关闭
  dialogContainer.addEventListener('click', (e) => {
    if (e.target === dialogContainer) {
      dialogContainer.remove();
    }
  });

  // ESC键关闭
  const escHandler = (e) => {
    if (e.key === 'Escape') {
      dialogContainer.remove();
      document.removeEventListener('keydown', escHandler);
    }
  };
  document.addEventListener('keydown', escHandler);
}

// 显示确认对话框
function showConfirmDialog(message, onConfirm, onCancel) {
  // 移除已存在的对话框
  const existingDialog = document.querySelector('.confirm-dialog-container');
  if (existingDialog) {
    existingDialog.remove();
  }

  // 创建对话框容器
  const dialogContainer = document.createElement('div');
  dialogContainer.className = 'confirm-dialog-container';

  // 创建对话框
  const dialog = document.createElement('div');
  dialog.className = 'confirm-dialog';

  // 创建消息
  const messageElement = document.createElement('div');
  messageElement.className = 'confirm-message';
  messageElement.textContent = message;

  // 创建按钮容器
  const buttonContainer = document.createElement('div');
  buttonContainer.className = 'confirm-buttons';

  // 创建确认按钮
  const confirmButton = document.createElement('button');
  confirmButton.className = 'confirm-button confirm-yes';
  confirmButton.textContent = '确认';
  confirmButton.addEventListener('click', () => {
    dialogContainer.remove();
    if (onConfirm) onConfirm();
  });

  // 创建取消按钮
  const cancelButton = document.createElement('button');
  cancelButton.className = 'confirm-button confirm-no';
  cancelButton.textContent = '取消';
  cancelButton.addEventListener('click', () => {
    dialogContainer.remove();
    if (onCancel) onCancel();
  });

  // 组装对话框
  buttonContainer.appendChild(cancelButton);
  buttonContainer.appendChild(confirmButton);
  dialog.appendChild(messageElement);
  dialog.appendChild(buttonContainer);
  dialogContainer.appendChild(dialog);

  // 添加到页面
  document.body.appendChild(dialogContainer);

  // 显示动画
  setTimeout(() => {
    dialogContainer.classList.add('show');
  }, 10);

  // 点击对话框外部关闭
  dialogContainer.addEventListener('click', (e) => {
    if (e.target === dialogContainer) {
      dialogContainer.remove();
      if (onCancel) onCancel();
    }
  });

  // ESC键关闭
  const escHandler = (e) => {
    if (e.key === 'Escape') {
      dialogContainer.remove();
      document.removeEventListener('keydown', escHandler);
      if (onCancel) onCancel();
    }
  };
  document.addEventListener('keydown', escHandler);
}

// 显示错误状态
function showErrorState(errorType = 'module') {
  const promptsList = document.getElementById('promptsList');
  const emptyState = document.getElementById('emptyState');
  const promptsTitle = document.getElementById('promptsTitle');

  if (promptsList) {
    promptsList.style.display = 'none';
  }

  if (emptyState) {
    let errorContent = '';

    if (errorType === 'database') {
      errorContent = `
        <img src="../images/cross-circle.png" alt="错误" class="empty-state-icon">
        <h3>网络连接失败</h3>
        <p>无法连接到数据库服务，但您仍可以查看本地保存的提示词</p>
        <button id="retryConnection" class="go-to-home-btn">重试连接</button>
        <button id="offlineMode" class="go-to-home-btn" style="margin-left: 10px;">离线模式</button>
      `;
    } else {
      errorContent = `
        <img src="../images/cross-circle.png" alt="错误" class="empty-state-icon">
        <h3>加载失败</h3>
        <p>提示词管理器未能正确初始化，请刷新页面重试</p>
        <button onclick="location.reload()" class="go-to-home-btn">刷新页面</button>
      `;
    }

    emptyState.innerHTML = errorContent;
    emptyState.style.display = 'block';

    // 绑定按钮事件
    const retryBtn = document.getElementById('retryConnection');
    if (retryBtn) {
      retryBtn.addEventListener('click', () => {
        loadAndDisplayPrompts();
      });
    }

    const offlineBtn = document.getElementById('offlineMode');
    if (offlineBtn) {
      offlineBtn.addEventListener('click', () => {
        loadAndDisplayPrompts(true); // 强制离线模式
      });
    }
  }

  if (promptsTitle) {
    promptsTitle.textContent = '我的提示词 (加载失败)';
  }
}

// 显示提示框
function showToast(message, type = 'info') {
  // 移除已存在的提示框
  const existingToast = document.querySelector('.toast');
  if (existingToast) {
    existingToast.remove();
  }

  // 创建提示框元素
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;

  // 创建图标
  const icon = document.createElement('div');
  icon.className = 'toast-icon';

  // 根据类型设置图标
  switch (type) {
    case 'success':
      icon.innerHTML = '✓';
      break;
    case 'error':
      icon.innerHTML = '✗';
      break;
    case 'warning':
      icon.innerHTML = '!';
      break;
    default:
      icon.innerHTML = 'i';
  }

  // 创建文本
  const text = document.createElement('span');
  text.textContent = message;

  // 组装提示框
  toast.appendChild(icon);
  toast.appendChild(text);

  // 添加到页面
  document.body.appendChild(toast);

  // 显示动画
  setTimeout(() => {
    toast.classList.add('show');
  }, 10);

  // 3秒后隐藏并移除
  setTimeout(() => {
    toast.classList.remove('show');
    toast.classList.add('hide');

    // 动画结束后移除元素
    setTimeout(() => {
      if (toast.parentNode) {
        toast.parentNode.removeChild(toast);
      }
    }, 300);
  }, 3000);
}
