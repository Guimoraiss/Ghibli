const CONFIG = Object.freeze({
  storageKey: 'subly-subscriptions-v1',
  onboardingKey: 'subly-onboarding-complete',
  undoDuration: 8000,
  toastDuration: 3000,
  pages: {
    inicio: 'Visão geral',
    assinaturas: 'Minhas assinaturas',
    analise: 'Análises',
    simulador: 'Simulador',
  },
});

const CATEGORY_COLORS = Object.freeze({
  Streaming: '#ff7878',
  Música: '#70ebad',
  Trabalho: '#9b87f5',
  Educação: '#68a8ff',
  Fitness: '#ffb764',
  Armazenamento: '#62d8e7',
  Outros: '#9ba3b2',
});

const USAGE_LABELS = Object.freeze({
  high: 'Uso muito',
  medium: 'Uso pouco',
  low: 'Quase nunca',
});

const USAGE_DIVISORS = Object.freeze({ high: 20, medium: 6, low: 1 });

const ACTION_ICONS = Object.freeze({
  edit: '<span class="action-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="m4 20 4.2-1 10.5-10.5a2.1 2.1 0 0 0-3-3L5.2 16 4 20Z"/><path d="m14.5 6.5 3 3"/></svg></span>',
  trash: '<span class="action-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M4 7h16M9 7V4h6v3m3 0-1 13H7L6 7m4 4v5m4-5v5"/></svg></span>',
  more: '<span class="action-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/></svg></span>',
});

const ONBOARDING_STEPS = Object.freeze([
  {
    title: 'Todas as assinaturas. Uma visão clara.',
    text: 'Organize seus serviços, descubra desperdícios e tome decisões melhores com seu dinheiro.',
    icon: 'spark',
  },
  {
    title: 'Insights que trabalham por você.',
    text: 'Identificamos cobranças próximas, serviços pouco usados e gastos que podem ser reduzidos.',
    icon: 'chart',
  },
  {
    title: 'Veja o impacto no seu futuro.',
    text: 'Simule cancelamentos e descubra quanto a sua economia pode render ao longo dos anos.',
    icon: 'growth',
  },
]);

const ONBOARDING_ICONS = Object.freeze({
  spark: '<svg viewBox="0 0 24 24"><path d="M12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6 5.6 18.4"/></svg>',
  chart: '<svg viewBox="0 0 24 24"><path d="M4 19V9m6 10V5m6 14v-7m4 7H2"/></svg>',
  growth: '<svg viewBox="0 0 24 24"><path d="m5 16 5-5 3 3 6-7m-5 0h5v5"/></svg>',
});

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

const elements = {
  addSubscription: $('#addSubscription'),
  alertsGrid: $('#alertsGrid'),
  annualTotal: $('#annualTotal'),
  averageCost: $('#averageCost'),
  billingTimeline: $('#billingTimeline'),
  cancelList: $('#cancelList'),
  cancelModal: $('#cancelModal'),
  categoryFilter: $('#categoryFilter'),
  closeModal: $('#closeModal'),
  costPreviewValue: $('#costPreview strong'),
  currentDate: $('#currentDate'),
  donutChart: $('#donutChart'),
  donutLegend: $('#donutLegend'),
  donutTotal: $('#donutTotal'),
  emptyState: $('#emptyState'),
  fiveSavings: $('#fiveSavings'),
  globalSearch: $('#globalSearch'),
  globalSearchInput: $('#globalSearchInput'),
  interestRate: $('#interestRate'),
  lineChart: $('#lineChart'),
  listCount: $('#listCount'),
  listMonthly: $('#listMonthly'),
  listSearch: $('#listSearch'),
  mainInsightAction: $('#mainInsightAction'),
  mainInsightText: $('#mainInsightText'),
  mainInsightTitle: $('#mainInsightTitle'),
  miniBars: $('#miniBars'),
  mobileAdd: $('#mobileAdd'),
  monthlySavings: $('#monthlySavings'),
  monthlyTotal: $('#monthlyTotal'),
  monthlyTrend: $('#monthlyTrend'),
  navCount: $('#navCount'),
  nextBillDate: $('#nextBillDate'),
  nextBillLogo: $('#nextBillLogo'),
  nextBillName: $('#nextBillName'),
  nextBillValue: $('#nextBillValue'),
  nextOnboarding: $('#nextOnboarding'),
  onboarding: $('#onboarding'),
  onboardingText: $('#onboardingText'),
  onboardingTitle: $('#onboardingTitle'),
  onboardingVisual: $('#onboardingVisual span'),
  pageTitle: $('#pageTitle'),
  periodToggle: $('#periodToggle'),
  projectionChart: $('#projectionChart'),
  rankingChart: $('#rankingChart'),
  rateLabel: $('#rateLabel'),
  reorderButton: $('#reorderButton'),
  saveSubscription: $('#saveSubscription'),
  selectAll: $('#selectAll'),
  serviceCategory: $('#serviceCategory'),
  serviceCycle: $('#serviceCycle'),
  serviceDate: $('#serviceDate'),
  serviceName: $('#serviceName'),
  serviceValue: $('#serviceValue'),
  skipOnboarding: $('#skipOnboarding'),
  sortFilter: $('#sortFilter'),
  subscriptionForm: $('#subscriptionForm'),
  subscriptionId: $('#subscriptionId'),
  subscriptionList: $('#subscriptionList'),
  subscriptionModal: $('#subscriptionModal'),
  tenSavings: $('#tenSavings'),
  toast: $('#toast'),
  toastMessage: $('#toastMessage'),
  totalCaption: $('#totalCaption'),
  undoButton: $('#undoButton'),
  upcomingTotal: $('#upcomingTotal'),
  usagePreview: $('#usagePreview'),
  yearSavings: $('#yearSavings'),
};

const state = {
  subscriptions: loadSubscriptions(),
  deletedSubscription: null,
  annualView: false,
  onboardingStep: 0,
  timers: {
    delete: null,
    resize: null,
    toast: null,
  },
};

// Data and persistence

function createSampleSubscriptions() {
  return [
    { id: 'netflix', name: 'Netflix', value: 55.9, cycle: 'monthly', category: 'Streaming', date: futureDate(3), usage: 'high' },
    { id: 'spotify', name: 'Spotify', value: 21.9, cycle: 'monthly', category: 'Música', date: futureDate(8), usage: 'high' },
    { id: 'notion', name: 'Notion', value: 48, cycle: 'monthly', category: 'Trabalho', date: futureDate(14), usage: 'medium' },
    { id: 'gympass', name: 'Wellhub', value: 89.9, cycle: 'monthly', category: 'Fitness', date: futureDate(21), usage: 'low' },
    { id: 'icloud', name: 'iCloud+', value: 14.9, cycle: 'monthly', category: 'Armazenamento', date: futureDate(26), usage: 'high' },
    { id: 'duolingo', name: 'Duolingo', value: 179.9, cycle: 'annual', category: 'Educação', date: futureDate(29), usage: 'medium' },
  ];
}

function normalizeSubscription(item) {
  if (!item || typeof item !== 'object') return null;

  const name = typeof item.name === 'string' ? item.name.trim() : '';
  const value = Number(item.value);
  const date = typeof item.date === 'string' ? item.date : '';

  if (!name || !Number.isFinite(value) || value <= 0 || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return null;
  }

  return {
    id: String(item.id || Date.now()),
    name,
    value,
    cycle: item.cycle === 'annual' ? 'annual' : 'monthly',
    category: typeof item.category === 'string' && item.category ? item.category : 'Outros',
    date,
    usage: Object.hasOwn(USAGE_LABELS, item.usage) ? item.usage : 'medium',
  };
}

function loadSubscriptions() {
  try {
    const storedValue = localStorage.getItem(CONFIG.storageKey);
    if (storedValue === null) return createSampleSubscriptions();

    const parsedValue = JSON.parse(storedValue);
    if (!Array.isArray(parsedValue)) return createSampleSubscriptions();

    return parsedValue.map(normalizeSubscription).filter(Boolean);
  } catch (error) {
    console.warn('Não foi possível carregar as assinaturas salvas.', error);
    return createSampleSubscriptions();
  }
}

function saveSubscriptions() {
  try {
    localStorage.setItem(CONFIG.storageKey, JSON.stringify(state.subscriptions));
    return true;
  } catch (error) {
    console.warn('Não foi possível salvar as assinaturas.', error);
    return false;
  }
}

function hasCompletedOnboarding() {
  try {
    return localStorage.getItem(CONFIG.onboardingKey) === 'true';
  } catch (error) {
    console.warn('Não foi possível consultar o estado do onboarding.', error);
    return false;
  }
}

function saveOnboardingCompletion() {
  try {
    localStorage.setItem(CONFIG.onboardingKey, 'true');
  } catch (error) {
    console.warn('Não foi possível salvar o estado do onboarding.', error);
  }
}

// Formatting and calculations

function futureDate(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
}

function daysUntil(dateString) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(`${dateString}T12:00:00`);
  return Math.ceil((target - today) / 86400000);
}

function displayDate(dateString) {
  return new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'short' })
    .format(new Date(`${dateString}T12:00:00`))
    .replace('.', '');
}

function formatMoney(value) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value || 0);
}

function formatCompactMoney(value) {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    maximumFractionDigits: 0,
  }).format(value || 0);
}

function parseCurrency(value) {
  const cleanValue = String(value ?? '').replace(/[^\d,.-]/g, '');
  const normalizedValue = cleanValue.includes(',')
    ? cleanValue.replace(/\./g, '').replace(',', '.')
    : cleanValue;
  return Number(normalizedValue) || 0;
}

function formatInputMoney(value) {
  return Number(value || 0).toFixed(2).replace('.', ',');
}

function getMonthlyValue(subscription) {
  return subscription.cycle === 'annual' ? subscription.value / 12 : subscription.value;
}

function getMonthlyTotal(items = state.subscriptions) {
  return items.reduce((total, subscription) => total + getMonthlyValue(subscription), 0);
}

function calculateFutureValue(monthlyValue, years, annualRate) {
  const months = years * 12;
  const monthlyRate = annualRate / 100 / 12;
  return monthlyRate === 0
    ? monthlyValue * months
    : monthlyValue * ((Math.pow(1 + monthlyRate, months) - 1) / monthlyRate);
}

function groupSubscriptionsByCategory() {
  return state.subscriptions.reduce((groups, subscription) => {
    (groups[subscription.category] ??= []).push(subscription);
    return groups;
  }, {});
}

function escapeHtml(value) {
  const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#039;', '"': '&quot;' };
  return String(value).replace(/[&<>'"]/g, (character) => entities[character]);
}

function getCategoryColor(category) {
  return CATEGORY_COLORS[category] || CATEGORY_COLORS.Outros;
}

function getLogoStyle(subscription) {
  const color = getCategoryColor(subscription.category);
  return `style="color:${color};background:${color}16;border-color:${color}2d"`;
}

// Initialization and events

function init() {
  elements.currentDate.textContent = new Intl.DateTimeFormat('pt-BR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(new Date());

  elements.serviceDate.min = new Date().toISOString().slice(0, 10);
  bindEvents();
  handleRouteChange();
  renderAll();

  if (!hasCompletedOnboarding()) {
    elements.onboarding.hidden = false;
  }
}

function bindEvents() {
  window.addEventListener('hashchange', handleRouteChange);
  window.addEventListener('resize', scheduleChartRender);
  document.addEventListener('click', handleDocumentClick);
  document.addEventListener('keydown', handleKeyboardShortcuts);

  elements.addSubscription.addEventListener('click', () => openSubscriptionModal());
  elements.mobileAdd.addEventListener('click', () => openSubscriptionModal());
  elements.closeModal.addEventListener('click', closeSubscriptionModal);
  elements.cancelModal.addEventListener('click', closeSubscriptionModal);
  elements.subscriptionForm.addEventListener('submit', handleSubscriptionSubmit);

  $$('[data-quick-service]').forEach((button) => {
    button.addEventListener('click', () => applyQuickService(button.dataset.quickService));
  });

  elements.serviceValue.addEventListener('input', updateCostPreview);
  elements.serviceValue.addEventListener('blur', formatValueInput);
  elements.serviceCycle.addEventListener('change', updateCostPreview);
  elements.mainInsightAction.addEventListener('click', handleMainInsightAction);
  elements.periodToggle.addEventListener('click', togglePeriod);
  $('#searchToggle').addEventListener('click', toggleGlobalSearch);
  elements.globalSearchInput.addEventListener('input', handleGlobalSearch);
  elements.listSearch.addEventListener('input', renderSubscriptionList);
  elements.categoryFilter.addEventListener('change', renderSubscriptionList);
  elements.sortFilter.addEventListener('change', renderSubscriptionList);
  elements.reorderButton.addEventListener('click', reverseSubscriptionOrder);
  elements.undoButton.addEventListener('click', undoDelete);
  elements.interestRate.addEventListener('input', renderSimulator);
  elements.selectAll.addEventListener('click', toggleSelectAll);
  elements.cancelList.addEventListener('change', renderSimulator);
  elements.nextOnboarding.addEventListener('click', showNextOnboardingStep);
  elements.skipOnboarding.addEventListener('click', finishOnboarding);
}

function handleDocumentClick(event) {
  const navigationButton = event.target.closest('[data-go]');
  if (navigationButton) location.hash = navigationButton.dataset.go;

  const addButton = event.target.closest('[data-add], [data-inline-add]');
  if (addButton) openSubscriptionModal();

  const editButton = event.target.closest('[data-edit]');
  if (editButton) openSubscriptionModal(editButton.dataset.edit);

  const deleteButton = event.target.closest('[data-delete]');
  if (deleteButton) deleteSubscription(deleteButton.dataset.delete);
}

function handleKeyboardShortcuts(event) {
  if (event.key === '/' && !isTyping()) {
    event.preventDefault();
    openSearch();
  }

  if (event.key === 'Escape') {
    closeSubscriptionModal();
    closeSearch();
  }

  if (event.key.toLowerCase() === 'n' && !isTyping()) {
    openSubscriptionModal();
  }
}

function isTyping() {
  return ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName);
}

function scheduleChartRender() {
  if (!$('#analise').classList.contains('is-active')) return;
  cancelAnimationFrame(state.timers.resize);
  state.timers.resize = requestAnimationFrame(renderCharts);
}

function handleRouteChange() {
  const requestedPage = (location.hash || '#inicio').slice(1);
  const activePage = Object.hasOwn(CONFIG.pages, requestedPage) ? requestedPage : 'inicio';

  $$('.page').forEach((section) => {
    section.classList.toggle('is-active', section.id === activePage);
  });

  $$('[data-page]').forEach((link) => {
    link.classList.toggle('is-active', link.dataset.page === activePage);
  });

  elements.pageTitle.textContent = CONFIG.pages[activePage];
  window.scrollTo({ top: 0, behavior: 'smooth' });

  if (activePage === 'analise') requestAnimationFrame(renderCharts);
  if (activePage === 'simulador') renderSimulator();
}

// Main render flow

function renderAll() {
  renderSummary();
  renderMiniBars();
  renderNextBill();
  renderBillingTimeline();
  renderHomeSubscriptions();
  populateCategoryFilter();
  renderSubscriptionList();
  renderInsights();
  renderUsagePreview();
  renderCancelList();
  renderSimulator();

  if ($('#analise').classList.contains('is-active')) {
    renderCharts();
  }
}

function renderSummary() {
  const monthlyTotal = getMonthlyTotal();
  const visibleTotal = state.annualView ? monthlyTotal * 12 : monthlyTotal;
  const change = Math.min(18, Math.max(2, state.subscriptions.length * 1.3));

  elements.navCount.textContent = state.subscriptions.length;
  elements.monthlyTotal.textContent = formatMoney(visibleTotal);
  elements.annualTotal.textContent = `${formatMoney(monthlyTotal * 12)} / ano`;
  elements.totalCaption.textContent = state.annualView
    ? 'Projeção anual das assinaturas ativas'
    : 'Somando suas assinaturas ativas';
  elements.monthlyTrend.textContent = `↓ ${change.toFixed(1).replace('.', ',')}%`;
}

function renderMiniBars() {
  const labels = ['Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul'];
  const factors = [0.81, 0.86, 0.83, 0.92, 0.95, 1];
  const monthlyTotal = getMonthlyTotal();

  elements.miniBars.innerHTML = labels
    .map((label, index) => `
      <div
        class="mini-bar"
        data-label="${label}"
        style="height:${Math.max(15, factors[index] * 75)}%;animation-delay:${index * 0.06}s"
        title="${formatMoney(monthlyTotal * factors[index])}"
      ></div>
    `)
    .join('');
}

function getUpcomingSubscriptions(maxDays = Infinity) {
  return state.subscriptions
    .map((subscription) => ({ ...subscription, days: daysUntil(subscription.date) }))
    .filter((subscription) => subscription.days >= 0 && subscription.days <= maxDays)
    .sort((first, second) => first.days - second.days);
}

function renderNextBill() {
  const nextBill = getUpcomingSubscriptions()[0];

  if (!nextBill) {
    elements.nextBillName.textContent = 'Nenhuma cobrança';
    elements.nextBillDate.textContent = 'Cadastre uma assinatura';
    elements.nextBillValue.textContent = formatMoney(0);
    return;
  }

  elements.nextBillLogo.textContent = nextBill.name[0].toUpperCase();
  elements.nextBillLogo.style.color = getCategoryColor(nextBill.category);
  elements.nextBillName.textContent = nextBill.name;
  elements.nextBillDate.textContent = nextBill.days === 0
    ? 'Hoje'
    : `Em ${nextBill.days} dia${nextBill.days === 1 ? '' : 's'} • ${displayDate(nextBill.date)}`;
  elements.nextBillValue.textContent = formatMoney(nextBill.value);
}

function renderBillingTimeline() {
  const ranges = [
    { title: 'Hoje', min: 0, max: 0 },
    { title: 'Próximos 7 dias', min: 1, max: 7 },
    { title: 'Próximos 30 dias', min: 8, max: 30 },
  ];
  const upcoming = getUpcomingSubscriptions(30);
  const upcomingValue = upcoming.reduce((total, subscription) => total + subscription.value, 0);

  elements.upcomingTotal.textContent = `${formatMoney(upcomingValue)} nos próximos 30 dias`;
  elements.billingTimeline.innerHTML = ranges.map((range) => billingGroupTemplate(range, upcoming)).join('');
}

function billingGroupTemplate(range, upcoming) {
  const items = upcoming.filter(({ days }) => days >= range.min && days <= range.max);
  const subtotal = items.reduce((total, item) => total + item.value, 0);
  const content = items.length
    ? items.slice(0, 3).map(billingItemTemplate).join('')
    : '<div class="billing-empty">Nenhuma cobrança neste período.</div>';

  return `
    <section class="billing-group">
      <div class="billing-group__title">
        <span>${range.title}</span>
        <strong>${formatMoney(subtotal)}</strong>
      </div>
      ${content}
    </section>
  `;
}

function billingItemTemplate(subscription) {
  return `
    <div class="billing-item">
      <div class="service-logo" ${getLogoStyle(subscription)}>${escapeHtml(subscription.name[0])}</div>
      <div>
        <span>${escapeHtml(subscription.name)}</span>
        <small>${subscription.days === 0 ? 'Cobrança hoje' : `em ${subscription.days} dias`}</small>
      </div>
      <strong>${formatMoney(subscription.value)}</strong>
    </div>
  `;
}

function renderHomeSubscriptions() {
  const content = state.subscriptions.slice(0, 4).map(subscriptionCardTemplate).join('');
  $('#homeSubscriptions').innerHTML = content || `
    <article class="subscription-card panel">
      <h3>Comece por aqui</h3>
      <p class="label">Adicione sua primeira assinatura.</p>
      <button class="text-button" data-inline-add type="button">Adicionar agora →</button>
    </article>
  `;
}

function subscriptionCardTemplate(subscription) {
  const remainingDays = daysUntil(subscription.date);
  const dueLabel = remainingDays >= 0 ? `em ${remainingDays} dias` : 'data vencida';

  return `
    <article class="subscription-card panel">
      <div class="subscription-card__top">
        <div class="service-logo" ${getLogoStyle(subscription)}>${escapeHtml(subscription.name[0].toUpperCase())}</div>
        <button
          class="more-button"
          type="button"
          data-edit="${escapeHtml(subscription.id)}"
          aria-label="Editar ${escapeHtml(subscription.name)}"
          title="Editar assinatura"
        >${ACTION_ICONS.more}</button>
      </div>
      <h3>${escapeHtml(subscription.name)}</h3>
      <span class="subscription-card__category">${escapeHtml(subscription.category)}</span>
      <div class="subscription-card__meta">
        <strong>${formatMoney(getMonthlyValue(subscription))}<small>/mês</small></strong>
        <span>${dueLabel}<br>${displayDate(subscription.date)}</span>
      </div>
    </article>
  `;
}

// Subscription list

function populateCategoryFilter() {
  const currentCategory = elements.categoryFilter.value;
  const categories = [...new Set(state.subscriptions.map(({ category }) => category))];

  elements.categoryFilter.innerHTML = '<option value="all">Todas as categorias</option>'
    + categories.map((category) => `<option>${escapeHtml(category)}</option>`).join('');
  elements.categoryFilter.value = categories.includes(currentCategory) ? currentCategory : 'all';
}

function getFilteredSubscriptions() {
  const query = elements.listSearch.value.trim().toLowerCase();
  const category = elements.categoryFilter.value;
  const sort = elements.sortFilter.value;

  return state.subscriptions
    .filter((subscription) => {
      const matchesQuery = subscription.name.toLowerCase().includes(query)
        || subscription.category.toLowerCase().includes(query);
      return matchesQuery && (category === 'all' || subscription.category === category);
    })
    .sort((first, second) => compareSubscriptions(first, second, sort));
}

function compareSubscriptions(first, second, sort) {
  if (sort === 'value-desc') return getMonthlyValue(second) - getMonthlyValue(first);
  if (sort === 'value-asc') return getMonthlyValue(first) - getMonthlyValue(second);
  if (sort === 'date-asc') return new Date(first.date) - new Date(second.date);
  return first.name.localeCompare(second.name);
}

function renderSubscriptionList() {
  const subscriptions = getFilteredSubscriptions();
  const filteredTotal = getMonthlyTotal(subscriptions);

  elements.listCount.textContent = `${subscriptions.length} assinatura${subscriptions.length === 1 ? '' : 's'}`;
  elements.listMonthly.textContent = `${formatMoney(filteredTotal)} por mês`;
  elements.emptyState.hidden = subscriptions.length !== 0;
  elements.subscriptionList.innerHTML = subscriptions.map(subscriptionListItemTemplate).join('');

  bindDragAndDrop();
}

function subscriptionListItemTemplate(subscription) {
  const safeId = escapeHtml(subscription.id);
  const safeName = escapeHtml(subscription.name);

  return `
    <article class="list-item" draggable="true" data-item-id="${safeId}">
      <div class="service-logo" ${getLogoStyle(subscription)}>${escapeHtml(subscription.name[0].toUpperCase())}</div>
      <div class="list-item__name">
        <strong>${safeName}</strong>
        <span>${escapeHtml(subscription.category)} • ${subscription.cycle === 'annual' ? 'Anual' : 'Mensal'}</span>
      </div>
      <div class="list-item__info">
        <span>Próxima cobrança</span>
        <strong>${displayDate(subscription.date)}</strong>
      </div>
      <div class="list-item__info list-item__usage">
        <span>Frequência</span>
        <strong class="usage-badge ${subscription.usage}">${USAGE_LABELS[subscription.usage]}</strong>
      </div>
      <strong class="list-item__value">${formatMoney(getMonthlyValue(subscription))}/mês</strong>
      <div class="item-actions">
        <button data-edit="${safeId}" title="Editar assinatura" aria-label="Editar ${safeName}">${ACTION_ICONS.edit}</button>
        <button class="delete" data-delete="${safeId}" title="Excluir assinatura" aria-label="Excluir ${safeName}">${ACTION_ICONS.trash}</button>
      </div>
    </article>
  `;
}

function bindDragAndDrop() {
  let draggedId = null;

  $$('.list-item[draggable]').forEach((item) => {
    item.addEventListener('dragstart', () => {
      draggedId = item.dataset.itemId;
      item.classList.add('is-dragging');
    });
    item.addEventListener('dragend', clearDragStyles);
    item.addEventListener('dragover', (event) => {
      event.preventDefault();
      if (item.dataset.itemId !== draggedId) item.classList.add('drag-over');
    });
    item.addEventListener('dragleave', () => item.classList.remove('drag-over'));
    item.addEventListener('drop', (event) => handleSubscriptionDrop(event, draggedId, item.dataset.itemId));
  });
}

function clearDragStyles() {
  $$('.list-item').forEach((item) => item.classList.remove('is-dragging', 'drag-over'));
}

function handleSubscriptionDrop(event, draggedId, targetId) {
  event.preventDefault();
  if (!draggedId || draggedId === targetId) return;

  const sourceIndex = state.subscriptions.findIndex(({ id }) => id === draggedId);
  const targetIndex = state.subscriptions.findIndex(({ id }) => id === targetId);
  if (sourceIndex < 0 || targetIndex < 0) return;

  const [movedSubscription] = state.subscriptions.splice(sourceIndex, 1);
  state.subscriptions.splice(targetIndex, 0, movedSubscription);
  saveSubscriptions();
  renderAll();
  showToast('Nova ordem salva.');
}

// Insights and analysis

function renderInsights() {
  const lowUsageSubscriptions = state.subscriptions.filter(({ usage }) => usage === 'low');
  const annualTotal = getMonthlyTotal() * 12;

  let title = 'Seus gastos estão sob controle';
  let text = `Você investe ${formatMoney(annualTotal)} por ano em ${state.subscriptions.length} serviços ativos.`;

  if (lowUsageSubscriptions.length) {
    const possibleSavings = getMonthlyTotal(lowUsageSubscriptions);
    title = `Você pode economizar ${formatMoney(possibleSavings)} por mês`;
    text = `${lowUsageSubscriptions.map(({ name }) => name).join(' e ')} ${lowUsageSubscriptions.length > 1 ? 'foram marcados' : 'foi marcado'} como pouco usado. Talvez seja hora de revisar.`;
  }

  elements.mainInsightTitle.textContent = title;
  elements.mainInsightText.textContent = text;
  elements.mainInsightAction.textContent = lowUsageSubscriptions.length ? 'Simular economia →' : 'Ver análise →';
  elements.mainInsightAction.dataset.target = lowUsageSubscriptions.length ? 'simulador' : 'analise';
  elements.alertsGrid.innerHTML = createAlerts(lowUsageSubscriptions).map(alertTemplate).join('');
}

function createAlerts(lowUsageSubscriptions) {
  const groupedCategories = Object.entries(groupSubscriptionsByCategory());
  const duplicatedCategory = groupedCategories.find(([, items]) => items.length > 1);
  const upcoming = getUpcomingSubscriptions(30);
  const alerts = [];

  if (duplicatedCategory) {
    alerts.push({
      icon: '⌘',
      title: 'Serviços que se sobrepõem',
      text: `Você tem ${duplicatedCategory[1].length} serviços em ${duplicatedCategory[0]}. Eles entregam benefícios parecidos.`,
      type: '',
    });
  }

  if (lowUsageSubscriptions.length) {
    const subscription = lowUsageSubscriptions[0];
    alerts.push({
      icon: '◷',
      title: 'Pouco uso, custo relevante',
      text: `Revisar ${subscription.name} pode liberar ${formatMoney(getMonthlyValue(subscription))} todo mês.`,
      type: 'warning',
    });
  }

  if (upcoming.length) {
    alerts.push({
      icon: '!',
      title: 'Cobranças se aproximando',
      text: `${upcoming.length} cobrança${upcoming.length > 1 ? 's chegam' : ' chega'} nos próximos 30 dias.`,
      type: 'danger',
    });
  }

  if (!alerts.length) {
    alerts.push({ icon: '✓', title: 'Tudo organizado', text: 'Nenhum alerta crítico encontrado neste momento.', type: '' });
  }

  return alerts;
}

function alertTemplate(alert) {
  return `
    <article class="panel alert-card ${alert.type}">
      <span class="alert-card__icon">${alert.icon}</span>
      <h3>${alert.title}</h3>
      <p>${alert.text}</p>
    </article>
  `;
}

function renderUsagePreview() {
  const usageOrder = { low: 0, medium: 1, high: 2 };
  const subscriptions = [...state.subscriptions]
    .sort((first, second) => usageOrder[first.usage] - usageOrder[second.usage])
    .slice(0, 2);

  elements.usagePreview.innerHTML = subscriptions.map((subscription) => `
    <div class="usage-row">
      <div class="service-logo" ${getLogoStyle(subscription)}>${escapeHtml(subscription.name[0])}</div>
      <div>
        <span>${escapeHtml(subscription.name)}</span>
        <small>${USAGE_LABELS[subscription.usage]}</small>
      </div>
      <strong>${formatMoney(getMonthlyValue(subscription) / USAGE_DIVISORS[subscription.usage])}/uso</strong>
    </div>
  `).join('') || '<p class="label">Sem dados de uso.</p>';
}

function renderCharts() {
  const totals = Object.entries(groupSubscriptionsByCategory())
    .map(([name, subscriptions]) => ({
      name,
      value: getMonthlyTotal(subscriptions),
      color: getCategoryColor(name),
    }))
    .sort((first, second) => second.value - first.value);

  drawDonutChart(totals);
  drawLineChart();
  renderRanking();

  const monthlyTotal = getMonthlyTotal();
  elements.averageCost.textContent = formatMoney(state.subscriptions.length ? monthlyTotal / state.subscriptions.length : 0);
  elements.donutTotal.textContent = formatCompactMoney(monthlyTotal);
  elements.donutLegend.innerHTML = totals.slice(0, 5).map((item) => `
    <div class="legend-row">
      <i style="background:${item.color}"></i>
      <span>${escapeHtml(item.name)}</span>
      <strong>${Math.round((item.value / (monthlyTotal || 1)) * 100)}%</strong>
    </div>
  `).join('');
}

function setupCanvas(canvas) {
  const rectangle = canvas.getBoundingClientRect();
  const pixelRatio = Math.min(devicePixelRatio || 1, 2);
  canvas.width = rectangle.width * pixelRatio;
  canvas.height = rectangle.height * pixelRatio;

  const context = canvas.getContext('2d');
  context.scale(pixelRatio, pixelRatio);
  return { context, width: rectangle.width, height: rectangle.height };
}

function drawDonutChart(items) {
  if (!elements.donutChart.offsetParent) return;

  const { context, width, height } = setupCanvas(elements.donutChart);
  const total = items.reduce((sum, item) => sum + item.value, 0) || 1;
  const centerX = width / 2;
  const centerY = height / 2;
  const radius = Math.min(width, height) * 0.36;
  let startAngle = -Math.PI / 2;

  items.forEach((item) => {
    const angle = (item.value / total) * Math.PI * 2;
    context.beginPath();
    context.arc(centerX, centerY, radius, startAngle, startAngle + angle);
    context.strokeStyle = item.color;
    context.lineWidth = 18;
    context.lineCap = 'round';
    context.stroke();
    startAngle += angle + 0.025;
  });

  if (!items.length) {
    context.beginPath();
    context.arc(centerX, centerY, radius, 0, Math.PI * 2);
    context.strokeStyle = '#252b38';
    context.lineWidth = 18;
    context.stroke();
  }
}

function drawLineChart() {
  if (!elements.lineChart.offsetParent) return;

  const { context, width, height } = setupCanvas(elements.lineChart);
  const values = [0.78, 0.84, 0.82, 0.9, 0.94, 1].map((factor) => getMonthlyTotal() * factor);
  const padding = { x: 24, y: 25, bottom: 25 };
  const maximum = Math.max(...values, 1) * 1.12;

  drawChartGrid(context, width, height, padding);

  const points = values.map((value, index) => ({
    x: padding.x + (index * (width - padding.x - 15)) / (values.length - 1),
    y: height - padding.bottom - (value / maximum) * (height - padding.y - padding.bottom),
  }));

  drawLineArea(context, points, height - padding.bottom, height);
  drawLinePath(context, points);
  drawLineLabels(context, points, height);
}

function drawChartGrid(context, width, height, padding) {
  context.strokeStyle = '#252b38';
  context.lineWidth = 1;

  for (let index = 0; index < 4; index += 1) {
    const y = padding.y + ((height - padding.y - padding.bottom) / 3) * index;
    context.beginPath();
    context.moveTo(padding.x, y);
    context.lineTo(width - 8, y);
    context.stroke();
  }
}

function drawLineArea(context, points, baseline, height) {
  const gradient = context.createLinearGradient(0, 0, 0, height);
  gradient.addColorStop(0, 'rgba(112,235,173,.22)');
  gradient.addColorStop(1, 'rgba(112,235,173,0)');

  context.beginPath();
  context.moveTo(points[0].x, baseline);
  points.forEach((point) => context.lineTo(point.x, point.y));
  context.lineTo(points.at(-1).x, baseline);
  context.fillStyle = gradient;
  context.fill();
}

function drawLinePath(context, points) {
  context.beginPath();
  points.forEach((point, index) => {
    if (index === 0) context.moveTo(point.x, point.y);
    else context.lineTo(point.x, point.y);
  });
  context.strokeStyle = '#70ebad';
  context.lineWidth = 2.5;
  context.lineJoin = 'round';
  context.stroke();

  points.forEach((point, index) => {
    context.beginPath();
    context.arc(point.x, point.y, index === points.length - 1 ? 4 : 2.5, 0, Math.PI * 2);
    context.fillStyle = '#70ebad';
    context.fill();
  });
}

function drawLineLabels(context, points, height) {
  const labels = ['Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul'];
  context.fillStyle = '#727b8b';
  context.font = '10px DM Sans';
  points.forEach((point, index) => context.fillText(labels[index], point.x - 8, height - 5));
}

function renderRanking() {
  const subscriptions = [...state.subscriptions]
    .sort((first, second) => getMonthlyValue(second) - getMonthlyValue(first))
    .slice(0, 5);
  const maximum = subscriptions.length ? getMonthlyValue(subscriptions[0]) : 1;

  elements.rankingChart.innerHTML = subscriptions.map((subscription, index) => `
    <div class="rank-row">
      <span>${index + 1}. ${escapeHtml(subscription.name)}</span>
      <div class="rank-track">
        <div class="rank-fill" style="width:${(getMonthlyValue(subscription) / maximum) * 100}%;animation-delay:${index * 0.08}s"></div>
      </div>
      <strong>${formatMoney(getMonthlyValue(subscription))}</strong>
    </div>
  `).join('') || '<p class="label">Adicione serviços para visualizar o ranking.</p>';
}

// Simulator

function renderCancelList() {
  const checkedIds = new Set($$('#cancelList input:checked').map(({ value }) => value));

  elements.cancelList.innerHTML = state.subscriptions.map((subscription) => `
    <label class="cancel-option">
      <input type="checkbox" value="${escapeHtml(subscription.id)}" ${checkedIds.has(subscription.id) ? 'checked' : ''}>
      <div class="service-logo" ${getLogoStyle(subscription)}>${escapeHtml(subscription.name[0])}</div>
      <span>
        <strong>${escapeHtml(subscription.name)}</strong>
        <span>${USAGE_LABELS[subscription.usage]}</span>
      </span>
      <strong>${formatMoney(getMonthlyValue(subscription))}</strong>
    </label>
  `).join('') || '<p class="label">Cadastre assinaturas para simular.</p>';
}

function renderSimulator() {
  const selectedIds = new Set($$('#cancelList input:checked').map(({ value }) => value));
  const monthlySavings = getMonthlyTotal(
    state.subscriptions.filter(({ id }) => selectedIds.has(id)),
  );
  const interestRate = Number(elements.interestRate.value);
  const projectedValues = Array.from(
    { length: 20 },
    (_, index) => calculateFutureValue(monthlySavings, (index + 1) / 2, interestRate),
  );
  const maximum = Math.max(...projectedValues, 1);

  elements.rateLabel.textContent = `${interestRate}%`;
  elements.monthlySavings.textContent = formatMoney(monthlySavings);
  elements.yearSavings.textContent = formatCompactMoney(calculateFutureValue(monthlySavings, 1, interestRate));
  elements.fiveSavings.textContent = formatCompactMoney(calculateFutureValue(monthlySavings, 5, interestRate));
  elements.tenSavings.textContent = formatCompactMoney(calculateFutureValue(monthlySavings, 10, interestRate));
  elements.projectionChart.innerHTML = projectedValues.map((value, index) => `
    <div
      class="projection-bar"
      style="height:${Math.max(2, (value / maximum) * 100)}%;animation-delay:${index * 0.025}s"
      title="${(index + 1) / 2} anos: ${formatCompactMoney(value)}"
    ></div>
  `).join('');
}

function toggleSelectAll() {
  const inputs = $$('#cancelList input');
  const shouldSelect = inputs.some((input) => !input.checked);
  inputs.forEach((input) => { input.checked = shouldSelect; });
  elements.selectAll.textContent = shouldSelect ? 'Limpar seleção' : 'Selecionar tudo';
  renderSimulator();
}

function handleMainInsightAction() {
  const target = elements.mainInsightAction.dataset.target || 'analise';

  if (target === 'simulador') {
    const lowUsageIds = new Set(
      state.subscriptions.filter(({ usage }) => usage === 'low').map(({ id }) => id),
    );
    $$('#cancelList input').forEach((input) => {
      input.checked = lowUsageIds.has(input.value);
    });
    renderSimulator();
  }

  location.hash = target;
}

// Subscription form and actions

function openSubscriptionModal(id) {
  const subscription = state.subscriptions.find((item) => item.id === id);
  const usage = subscription?.usage || 'high';

  $('#modalTitle').textContent = subscription ? 'Editar assinatura' : 'Nova assinatura';
  elements.subscriptionId.value = subscription?.id || '';
  elements.serviceName.value = subscription?.name || '';
  elements.serviceValue.value = subscription ? formatInputMoney(subscription.value) : '';
  elements.serviceCycle.value = subscription?.cycle || 'monthly';
  elements.serviceCategory.value = subscription?.category || 'Streaming';
  elements.serviceDate.value = subscription?.date || futureDate(7);
  $(`input[name="usage"][value="${usage}"]`).checked = true;

  clearFormErrors();
  updateCostPreview();
  elements.subscriptionModal.showModal();
  setTimeout(() => elements.serviceName.focus(), 100);
}

function closeSubscriptionModal() {
  if (elements.subscriptionModal.open) elements.subscriptionModal.close();
}

function applyQuickService(value) {
  const [name, price, category] = value.split('|');
  elements.serviceName.value = name;
  elements.serviceValue.value = formatInputMoney(price);
  elements.serviceCategory.value = category;
  updateCostPreview();
  elements.serviceName.focus();
}

function updateCostPreview() {
  const value = parseCurrency(elements.serviceValue.value);
  const monthlyValue = elements.serviceCycle.value === 'annual' ? value / 12 : value;
  elements.costPreviewValue.textContent = `${formatMoney(monthlyValue)} por mês`;
}

function formatValueInput() {
  const value = parseCurrency(elements.serviceValue.value);
  if (value > 0) elements.serviceValue.value = formatInputMoney(value);
  updateCostPreview();
}

function clearFormErrors() {
  $$('.field-error').forEach((element) => { element.textContent = ''; });
}

function setFieldError(field, message) {
  field.closest('.field').querySelector('.field-error').textContent = message;
}

function getSubscriptionFromForm() {
  const id = elements.subscriptionId.value;
  return {
    id: id || String(Date.now()),
    name: elements.serviceName.value.trim(),
    value: parseCurrency(elements.serviceValue.value),
    cycle: elements.serviceCycle.value,
    category: elements.serviceCategory.value,
    date: elements.serviceDate.value,
    usage: $('input[name="usage"]:checked').value,
  };
}

function validateSubscription(subscription) {
  let isValid = true;

  if (subscription.name.length < 2) {
    setFieldError(elements.serviceName, 'Digite um nome com pelo menos 2 caracteres.');
    isValid = false;
  }
  if (subscription.value <= 0) {
    setFieldError(elements.serviceValue, 'Informe um valor maior que zero.');
    isValid = false;
  }
  if (!subscription.date) {
    setFieldError(elements.serviceDate, 'Escolha a próxima cobrança.');
    isValid = false;
  }

  return isValid;
}

function handleSubscriptionSubmit(event) {
  event.preventDefault();
  clearFormErrors();

  const subscription = getSubscriptionFromForm();
  if (!validateSubscription(subscription)) return;

  const isEditing = Boolean(elements.subscriptionId.value);
  elements.saveSubscription.disabled = true;
  elements.saveSubscription.textContent = 'Salvando...';

  if (isEditing) {
    state.subscriptions = state.subscriptions.map((item) => (
      item.id === subscription.id ? subscription : item
    ));
  } else {
    state.subscriptions.unshift(subscription);
  }

  saveSubscriptions();
  closeSubscriptionModal();
  renderAll();
  showToast(isEditing ? 'Assinatura atualizada.' : 'Assinatura adicionada.');

  elements.saveSubscription.disabled = false;
  elements.saveSubscription.textContent = 'Salvar assinatura';
}

function deleteSubscription(id) {
  const index = state.subscriptions.findIndex((subscription) => subscription.id === id);
  if (index < 0) return;

  clearTimeout(state.timers.delete);
  clearTimeout(state.timers.toast);
  state.deletedSubscription = { item: { ...state.subscriptions[index] }, index };
  state.subscriptions.splice(index, 1);

  saveSubscriptions();
  renderAll();
  showToast(`${state.deletedSubscription.item.name} foi removido.`, true);

  state.timers.delete = setTimeout(() => {
    state.deletedSubscription = null;
    hideToast();
  }, CONFIG.undoDuration);
}

function undoDelete() {
  if (!state.deletedSubscription) {
    hideToast();
    return;
  }

  const deleted = state.deletedSubscription;
  state.deletedSubscription = null;
  clearTimeout(state.timers.delete);
  clearTimeout(state.timers.toast);

  const alreadyExists = state.subscriptions.some(({ id }) => id === deleted.item.id);
  if (!alreadyExists) {
    const restoreIndex = Math.min(deleted.index, state.subscriptions.length);
    state.subscriptions.splice(restoreIndex, 0, deleted.item);
  }

  saveSubscriptions();
  renderAll();
  showToast(`${deleted.item.name} foi restaurado.`);
}

function reverseSubscriptionOrder() {
  state.subscriptions.reverse();
  saveSubscriptions();
  renderAll();
  showToast('Ordem da lista invertida.');
}

// Interface helpers

function showToast(message, canUndo = false) {
  clearTimeout(state.timers.toast);
  elements.toastMessage.textContent = message;
  elements.undoButton.hidden = !canUndo;
  elements.toast.classList.remove('has-undo');
  void elements.toast.offsetWidth;
  elements.toast.classList.toggle('has-undo', canUndo);
  elements.toast.classList.add('is-visible');

  if (!canUndo) {
    state.timers.toast = setTimeout(hideToast, CONFIG.toastDuration);
  }
}

function hideToast() {
  clearTimeout(state.timers.toast);
  elements.toast.classList.remove('is-visible', 'has-undo');
  elements.undoButton.hidden = true;
}

function togglePeriod() {
  state.annualView = !state.annualView;
  $$('#periodToggle span').forEach((element, index) => {
    const shouldSelect = state.annualView ? index === 1 : index === 0;
    element.classList.toggle('is-selected', shouldSelect);
  });
  renderSummary();
}

function handleGlobalSearch(event) {
  elements.listSearch.value = event.target.value;
  location.hash = 'assinaturas';
  renderSubscriptionList();
}

function toggleGlobalSearch() {
  elements.globalSearch.hidden = !elements.globalSearch.hidden;
  if (!elements.globalSearch.hidden) elements.globalSearchInput.focus();
}

function openSearch() {
  elements.globalSearch.hidden = false;
  elements.globalSearchInput.focus();
}

function closeSearch() {
  elements.globalSearch.hidden = true;
}

// Onboarding

function showNextOnboardingStep() {
  if (state.onboardingStep === ONBOARDING_STEPS.length - 1) {
    finishOnboarding();
    return;
  }

  state.onboardingStep += 1;
  const step = ONBOARDING_STEPS[state.onboardingStep];
  elements.onboardingTitle.textContent = step.title;
  elements.onboardingText.textContent = step.text;
  elements.onboardingVisual.innerHTML = ONBOARDING_ICONS[step.icon];

  $$('.step-dots i').forEach((dot, index) => {
    dot.classList.toggle('is-active', index === state.onboardingStep);
  });

  elements.nextOnboarding.textContent = state.onboardingStep === ONBOARDING_STEPS.length - 1
    ? 'Começar agora →'
    : 'Continuar →';
}

function finishOnboarding() {
  saveOnboardingCompletion();
  elements.onboarding.hidden = true;
  elements.onboarding.setAttribute('aria-hidden', 'true');
}

init();
