installTheme59(document.getElementById('theme56'))
// All links, including the first featured figure, also work without scripts.
const slideControls = document.querySelector('.slide-controls')
if (slideControls) {
  const slides = [...document.querySelectorAll('.slides > a')]
  let index = 0
  slideControls.addEventListener('click', event => {
    const button = event.target.closest('button')
    if (!button) return
    slides[index].hidden = true
    index = (index + Number(button.dataset.step) + slides.length) % slides.length
    slides[index].hidden = false
  })
  slideControls.hidden = false
}

const filters = document.querySelector('.filters')
if (filters) {
  const samples = [...document.querySelectorAll('.sample')]
  filters.addEventListener('click', event => {
    const button = event.target.closest('button')
    if (!button) return
    const category = button.dataset.filter
    for (const item of filters.querySelectorAll('button')) {
      item.setAttribute('aria-pressed', String(item === button))
    }
    for (const sample of samples) {
      sample.hidden = category !== 'all' && !sample.dataset.tags.split(' ').includes(category)
    }
    const count = samples.filter(sample => !sample.hidden).length
    filters.querySelector('output').textContent = count + ' examples shown'
  })
  filters.hidden = false
}
