// Prop dressing for chapter 4. Buildings stand on the higher ledges; clusters of 2-4 small things hug the rims; fighting floors stay clear.
export function dress(A, B, C, P) {
  A.props = P(`
    arch 48.5,46.8; hook_lamp 44.4,46.8 52.8,46.8;
    tipple 44.6,32; blast 51.4,32; hook_lamp 41.2,32.4 48.6,32.6;
    crucible 43.4,35.6; ingots 45,36; hook_lamp 46.6,36.6; coal_heap 53,36.4; brazier 53.6,40.4; tools 42.8,41; quench 41.4,40.2; ice 43.4,37.4; anvil 45.4,41.4; valve 40.9,35.6;
    stack 28.6,31.4; lungs 32.8,32; hook_lamp 30,32.2;
    hook_lamp 25.4,33.4 34.6,40; moulds 28.6,41.8; quench 31.4,42; coal_heap 21,36.6; ingots 25.6,42.4; brazier 29.4,33.6; ice_b 20.4,33.6; tools 33.4,41.4; anvil 21.6,41.6; crucible 26.6,33.4; bollard 14.2,37.6;
    smithy 9,31.8; hook_lamp 5.6,32.2 12.2,32.2;
    ice 5.2,37.8; coal_heap 12.4,36.6; brazier 13,40.8; crucible 10.6,42.4; ingots 12,41.8; ice_b 9,35.4;
    foundry 11.2,17.2; smithy 18.6,17.2; hook_lamp 7,17 15.4,17.4;
    crane 12.5,24.5; hook_lamp 23.4,19.8 9.4,19.4 20.2,26; coal_heap 8.4,25.4; ingots 10.4,26.4; brazier 16.4,25.8; moulds 13.6,19.4; quench 24.4,24.8; ice 22.6,20.6; anvil 18,26.4; ice_b 7.8,24; valve 24.6,20; tools 19.6,19.4;
    lungs 35.6,17; hook_lamp 32.6,17.2 38.8,17.2;
    brazier 33,20.4; crucible 39.6,20.6; ice_b 33,26.6; coal_heap 36.4,27.2; hook_lamp 38.6,25.4; ingots 34.8,27.6; anvil 31.6,24.8;
    hook_lamp 46.6,17.4 53.4,21.4; furnace 47,20; moulds 48,27.4; coal_heap 53.2,22.8; ice 53,26; tools 46.4,26.4; brazier 45.6,20.6; quench 50.4,27.8; ingots 46,25.4; crucible 53.2,16.6;
    foundry 44.4,3.2; stack 49.4,3; tipple 39.6,3; hook_lamp 42.6,3.4 50.4,3.4;
    bellows 43,6.4; brazier 48,6.6; hook_lamp 39.4,6.2 53.8,8.6; anvil 46.2,11; ingots 47.4,11.4; coal_heap 41.4,11; ice 40.2,6.8; quench 53.6,10.4; valve 52.6,6.4; moulds 44.6,11.4;
    blast 13,2.6; foundry 19.6,2.6; smithy 26,2.6; hook_lamp 16.4,2.8 23.8,2.8;
    crane 18.4,9.6; hook_lamp 13,5.6 28.4,11 9.6,7.4; furnace 24.4,6.8; coal_heap 22.2,12.4; ingots 24,12.6; ice 10.6,6.6; brazier 25.4,12.4; quench 14.6,12.2; tools 17,12.4; moulds 26.4,12.6; anvil 11.8,12.2; valve 14.6,5.4; crucible 23,5.8; ice_b 29.4,10.4;
    chain_hook 33.4,36,o 28.6,21.4,o 35,6.6,o 5,7.6,o`);
  A.strings = [ { x0: 36.2, y0: 34.6, x1: 41.6, y1: 34.2, kind: 'lamps', sag: 9 }, { x0: 25, y0: 19.2, x1: 32, y1: 19, kind: 'lamps', sag: 10, seed: 3 }, { x0: 39.4, y0: 19.4, x1: 46.4, y1: 19.2, kind: 'lamps', sag: 9, seed: 6 }, { x0: 30.6, y0: 4.6, x1: 39, y1: 4.6, kind: 'lamps', sag: 11, seed: 1 } ];
  B.props = P(`
    foundry 43,4.2; blast 49.8,4.2; stack 38.8,4.2; arch 42.5,15.2; hook_lamp 46.8,4.4;
    coal_vault 46.6,7.6; hook_lamp 41,7.4 52.2,12; brazier 44,7.2 51.8,11.4; ice 52,14; ingots 45.6,12.4; moulds 48.4,14.8; ice_b 39.8,14; coal_heap 39.6,8.4; valve 40.4,7.4;
    lungs 50.6,20; stack 34.6,20; hook_lamp 38.6,20.2 47.4,20.2;
    crane 47.5,29; hook_lamp 34.6,24 52.6,25.6 40.2,29.6; coal_heap 36.4,22.2; ice 53,23.4; furnace 48.4,23.6; brazier 45.8,29.4; quench 39,30; ingots 37.6,30.2; anvil 53,29.4; ice_b 36,28.8; valve 53.4,21.8; crucible 41.4,30; moulds 50.8,30;
    smithy 10.6,17.2; blast 25,17.4; stack 21.6,17; hook_lamp 14.8,17.4 28,17.2;
    brazier 15.4,18.6 20.6,18.8; hook_lamp 9.4,19.4 27.4,20.6 17.6,30.6; coal_heap 10.4,23; ice 26.8,22; crucible 28,27.6; tools 10.4,29.4; ingots 16.6,30.2; quench 22.4,30.4; anvil 26,30; ice_b 9.4,28; moulds 20,31; valve 28,23; bollard 27.8,23.4;
    tipple 17,3; smithy 22,3; hook_lamp 14,3.2;
    furnace 22.6,7.4; ice 13.2,9; hook_lamp 25.4,9; brazier 13.8,6.4; coal_heap 23.4,11; ingots 21.4,11.4; anvil 14,11; tools 12.8,7.6;
    tipple 5,34.8; hook_lamp 7,34.8;
    lungs 7.4,37.6; hook_lamp 10,38.4 18.6,38.6 11.4,44.6; coal_heap 5,43.6; crane 13,44.4; brazier 5.6,40; ice 18.8,43.4; ice_b 6.4,38.4; quench 9.4,44.6; ingots 7,44.8; anvil 16.8,44.4; crucible 16.6,36.6;
    foundry 30.4,35.2; smithy 36.8,35.2; hook_lamp 33.6,35.4 27,35.4;
    brazier 28.4,39 36,39; hook_lamp 40,40.2 31.6,44.4; coal_heap 28.6,44; tools 34.6,44.2; ingots 30,45; crucible 32.4,38.6; valve 30.2,38.8; quench 33.2,44.8;
    hook_lamp 48.4,36 54,36.6; ice 46.8,36.4; ingots 47.6,35.4; coal_heap 53.6,34.6; brazier 50.4,34.8;
    bollard 41.6,43.7;
    chain_hook 31,23.4,o 24,39.6,o 45,40.6,o`);
  B.strings = [ { x0: 28.4, y0: 21.8, x1: 35.4, y1: 21.4, kind: 'lamps', sag: 9 }, { x0: 20, y0: 38, x1: 27.4, y1: 37.8, kind: 'lamps', sag: 9, seed: 2 }, { x0: 41, y0: 39, x1: 48.4, y1: 38, kind: 'lamps', sag: 10, seed: 4 }, { x0: 25.6, y0: 6, x1: 38.8, y1: 5.2, kind: 'lamps', sag: 16, seed: 5 } ];
  C.props = P(`
    foundry 10.6,6.2; blast 17.5,6.2; tipple 23,6.2; stack 26.6,6.2; hook_lamp 14.2,6.4 21,6.4 28.6,6.2;
    sluice 10.5,8.3 17.5,8.3 24.5,8.3;
    hook_lamp 6.4,12.4 28.6,13 28.6,21 6.4,18.6; brazier 6.8,21 28.6,17.6; coal_heap 9,22.4; ingots 11,22.6; ice 28.8,10; tools 24,22.6; quench 21.6,22.6; ice_b 6.8,9; moulds 15,22.8; anvil 18.4,22.6; crucible 26.4,22.4;
    bell 34,14.6; hook_lamp 32.6,12.4; ice 33,17 ; ice_b 35.6,16.6`);
  C.strings = [ { x0: 8, y0: 7.2, x1: 17, y1: 7, kind: 'lamps', sag: 9 }, { x0: 18, y0: 7, x1: 27.6, y1: 7.2, kind: 'lamps', sag: 9, seed: 2 }, { x0: 28.6, y0: 9.4, x1: 33, y1: 10.8, kind: 'lamps', sag: 9, seed: 1 } ];
}
