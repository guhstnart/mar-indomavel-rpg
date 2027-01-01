/* Biblioteca compartilhada de condições de Mar Indomável RPG.
   Duração 0 = sem expiração automática; a condição é removida pela cura/regra da mesa. */
(function(){
"use strict";
window.MI_CONDITION_PRESETS=[
 {id:"sangramento",nome:"Sangramento",efeito:"1d4 de dano direto no início do turno.",cura:"Kit Médico ou Medicina.",duracaoPadrao:0},
 {id:"queimado",nome:"Queimado",efeito:"1d6 de dano no início do turno e -2 nos acertos.",cura:"Rolar no chão.",duracaoPadrao:0},
 {id:"envenenado",nome:"Envenenado",efeito:"1d4 de dano e metade da Estamina.",cura:"Antídoto ou fim do combate.",duracaoPadrao:0},
 {id:"atordoado",nome:"Atordoado",efeito:"Perde ações e reação; movimento pela metade.",cura:"Passa sozinho.",duracaoPadrao:1},
 {id:"cegueira",nome:"Cegueira",efeito:"Desvantagem em ataques; inimigos ganham +2.",cura:"Limpar os olhos.",duracaoPadrao:0},
 {id:"lento",nome:"Lento",efeito:"Movimento pela metade e -2 na CA.",cura:"Fim do efeito.",duracaoPadrao:0},
 {id:"caido-imobilizado",nome:"Caído / Imobilizado",efeito:"Movimento 0; inimigos corpo a corpo ganham +2.",cura:"Levantar (metade do movimento) ou teste de FOR.",duracaoPadrao:0},
 {id:"amedrontado",nome:"Amedrontado",efeito:"Desvantagem em ataques e atributos.",cura:"Teste de SAB ou encorajamento.",duracaoPadrao:0},
 {id:"exausto",nome:"Exausto",efeito:"Sem Estamina nem habilidades; só ataque básico e movimento.",cura:"Descanso.",duracaoPadrao:0}
].map(function(item){return Object.freeze(item);});
window.MI_CONDITION_PRESETS_BY_ID=Object.freeze(window.MI_CONDITION_PRESETS.reduce(function(map,item){map[item.id]=item;return map;},{}));
})();