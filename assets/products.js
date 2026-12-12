for (const block of document.querySelectorAll('[data-products]')) {
  const find = selector => block.querySelector(selector);
  const filters = find('.product-filters');
  const limit = find('[data-limit]');
  const size = find('[data-size-filter]');
  const stock = find('[data-stock-filter]');
  const count = find('[data-product-count]');
  const cards = block.querySelectorAll('[data-price]');
  function update() {
    let n = 0;
    for (const card of cards) {
      const row = card.dataset;
      card.hidden = Boolean(size.value && row.size !== size.value ||
        stock.value && row.stock !== stock.value ||
        limit.validity.valid && limit.value && Number(row.price) > limit.valueAsNumber);
      if (!card.hidden) n++;
    }
    count.textContent = !limit.validity.valid ? 'Укажите сумму в целых рублях от нуля.' :
      n ? 'Показано ' + n + ' из ' + cards.length : 'Совпадений нет. Измените размер, цену или наличие.';
  }
  filters.hidden = false;
  filters.addEventListener('input',update);
  find('[data-clear]').addEventListener('click',()=>{
    limit.value = size.value = stock.value = '';
    update();
    size.focus();
  });
  update();
}
