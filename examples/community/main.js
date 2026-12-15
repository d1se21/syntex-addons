export default {
  onload(api) {
    api.commands.add({
      id: 'greet',
      name: { ru: 'Поздороваться', en: 'Say hello' },
      run: () => api.ui.notice(api.language() === 'ru' ? 'Привет из Syntex!' : 'Hello from Syntex!')
    })
  }
}
