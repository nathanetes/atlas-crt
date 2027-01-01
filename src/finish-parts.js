// The parts of the tool you can give another metal, dial or button, and what each wears until you do.
window.FINISH = {
  store: 'atlas-finish', button: '#metalBtn', stage: '.stage',
  parts: [
    { id: 'top', name: 'the top bar', el: '.nav', takes: ['metal', 'key'], wears: { metal: 'titanium', key: 'titanium' } },
    { id: 'left', name: 'the left panel', el: '.browser', takes: ['metal', 'dial', 'key'], wears: { metal: 'titanium', dial: 'black', key: 'black' } },
    { id: 'right', name: 'the signal chain', el: '.rack', takes: ['metal', 'dial', 'key'], wears: { metal: 'black', dial: 'titanium', key: 'black' } },
    { id: 'timeline', name: 'the timeline', el: '.timeline', takes: ['metal', 'dial', 'key'], wears: { metal: 'black', dial: 'titanium', key: 'black' } },
    { id: 'big', name: 'the big dial', el: '#master .ctl-box:first-child .knob', takes: ['dial'], wears: { dial: 'titanium' } },
  ],
};
