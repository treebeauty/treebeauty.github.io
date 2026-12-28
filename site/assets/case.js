// The example is embedded in the page. Exploring it never opens or changes a project.
const caseTree = document.querySelector('.case-tree')
if (caseTree) {
  const branchList = [...caseTree.querySelectorAll('[data-branch]')]
  const tips = branchList.filter(branch => branch.classList.contains('case-tip'))
  const output = caseTree.closest('.study').querySelector('output')
  const numbers = new Intl.NumberFormat('en')

  function selectBranch(branch) {
    for (const item of branchList) {
      item.setAttribute('aria-pressed', String(item === branch))
      item.setAttribute('tabindex', item === branch ? '0' : '-1')
    }
    const {name, gain, loss, first, end} = branch.dataset
    tips.forEach((tip, index) => {
      tip.classList.toggle('case-descendant', index >= first && index < end)
    })
    output.classList.toggle('case-ancestor', branch.classList.contains('case-internal'))
    output.querySelector('.case-name').textContent = name
    output.querySelector('.gain').textContent = '+' + numbers.format(gain)
    output.querySelector('.loss').textContent = '−' + numbers.format(loss)
  }

  caseTree.addEventListener('click', event => {
    const branch = event.target.closest('[data-branch]')
    if (branch) selectBranch(branch)
  })
  caseTree.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return
    const index = branchList.indexOf(event.target)
    if (index < 0) return
    let next = index
    switch (event.key) {
      case 'ArrowDown': case 'ArrowRight': next = Math.min(index + 1, branchList.length - 1); break
      case 'ArrowUp': case 'ArrowLeft': next = Math.max(index - 1, 0); break
      case 'Home': next = 0; break
      case 'End': next = branchList.length - 1; break
      case 'Enter': case ' ': break
      default: return
    }
    event.preventDefault()
    selectBranch(branchList[next])
    branchList[next].focus()
  })
}
