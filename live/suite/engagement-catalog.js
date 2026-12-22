'use strict';
(() => {
  const C=window.AdminCatalog,I=window.ZhiboSuiteInfo;
  for(const id of [...C.engagementPages,'levels','hosts','roomSettings']){
    const m=C.modules[id]||C.settings[id]||{id:'permissionMatrix',title:'用户等级权限矩阵',group:'用户管理',description:'逐项配置和查看各等级权限；权限逻辑在 H5 操作提交时执行。',fields:[]};
    const page={...m,displayFields:m.fields.map(x=>x.label),actionLabels:(m.actions||[]).map(a=>({edit:'编辑',toggle:'启用 / 停用',reverseGrowth:'管理员回退成长',endLink:'强制结束（须原因）',voidPK:'强制作废（须原因）'}[a]||a))};
    if(!page.actionLabels.length)page.actionLabels=['查看配置','校验差异','说明原因后保存'];
    const old=I.pages.findIndex(p=>p.id===id);if(old>=0)I.pages[old]=page;else I.pages.push(page);
  }
})();
