(()=>{
 const themes={sky:['#ede5f9','#594084'],gar:['#d9efda','#3e634b'],sea:['#d8eef9','#245b80'],cl:['#fae2ed','#913f69'],sun:['#ffe6bf','#884e17']};
 let key;try{key=localStorage.getItem('uns_theme')}catch{}
 const [wash,accent]=themes[key]||themes.sky;
 document.documentElement.style.setProperty('--tint',wash);document.documentElement.style.setProperty('--tone',accent)
})();
