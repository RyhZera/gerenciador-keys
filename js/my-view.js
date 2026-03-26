// Esse codigo abaixo serve para visualizar a senha ao segurar (não é o melhor metodo mas funciona).
output.addEventListener('mousedown', () => {
    output.type = 'text';
});

output.addEventListener('mouseup', () => {
    output.type = 'password';
});

output.addEventListener('mouseleave', () => {
    output.type = 'password';
});
// Funcionando no celular (meu codigo foi feito para mobile tb).
output.addEventListener('touchstart', () => {
    output.type = 'text';
});

output.addEventListener('touchend', () => {
    output.type = 'password';
});

// RYHAN CAMILO CAMPOS DESENVOLVEDOR WEB - SISTEMAS DE INFORMAÇÃO -
// CODIGO COM DIREITOS AUTORAIS - FEITO POR RYHAN CAMILO CAMPOS -