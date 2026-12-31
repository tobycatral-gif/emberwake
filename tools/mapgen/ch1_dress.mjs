// Prop dressing for chapter 1: clusters along edges and on the higher terraces; fighting space stays clear.
export function dress(A, B, C, P) {
  A.props = P(`
    tide_arch 10.5,42.6; wick_pack 13,30;
    washhouse_b 5.8,24.4; hook_lamp 8.4,25; bucket 4.3,25;
    washhouse_a 16.6,24.2; soap_stack 20,24.8; hook_lamp 13.2,25;
    linen_line 6,30.6 16.6,30; wash_tub 4.6,32.5 18.4,33.2; linen_heap 6.4,36.8 17.4,28.6; basket 5,28.4 14.6,28.8 7.6,32; bucket 19,31.4 8,37.4; soap_stack 15.2,37; ice_cluster 4.3,34.8; washboard 19.6,29.6; mooring 8.4,37.7 13.5,37.8; foam_pile 14,37.8 6,35;
    linen_mast 16.4,10.5; soap_stack 19,10.4; bucket 14.6,10.8;
    pump 14.8,13.2; mangle 5,16.4; wash_tub 17,14.4; linen_heap 7,18.3 17,12.9; basket 5.4,18.2 15.8,18.4; hook_lamp 13.6,19; ice_cluster 4.4,12.8; linen_line 14.6,20; washboard 7,11.6; bucket 6.2,17; barrel 15.8,12.8;
    ice_cluster 8.4,5; soap_stack 14.6,4.6; barrel 15.6,6.4; crate 14.4,7.4; linen_heap 8.2,7.6; hook_lamp 13.2,4.2;
    washhouse_a 28,6.9; boiler 33.6,7.4; washhouse_b 38,7; hook_lamp 25,7.8 31.2,8; linen_heap 36,8.2; bucket 30.8,8.3; barrel 40.4,8;
    linen_line 26.6,13; wash_tub 38.4,12.6; mangle 26.4,20; linen_heap 38.2,19.6; soap_stack 28.4,20.4; basket 37.4,11.6 26,15 35.6,20.6; pump 36,11.4; ice_cluster 39.2,14.4; bucket 39,17.4; washboard 25.6,12.4; foam_pile 33,19.6 28,11.6; hook_lamp 34.6,20.4 24.8,15.4; barrel 26.6,18.6;
    linen_mast 24.6,25; washhouse_b 38.6,24.4; hook_lamp 35.6,24.8; soap_stack 42,24.8;
    linen_line 27.6,30 35,37.6; wash_tub 24.4,31 42,35; mangle 41.4,28.4; linen_heap 25.4,37.4 38.6,29.2; basket 25.8,29.4 40,37 23.6,33; pump 42.2,31.2 36.4,28.3; soap_stack 28.4,38.2 43,32.6; bucket 26.6,36.4 31.4,38.4 33.4,30.8; washboard 24,29.4; ice_cluster 41.4,36.6; barrel 23.7,36.6 37.4,28.6; hook_lamp 29.4,26.6 34.4,27.2 23.6,35; foam_pile 37,38 30,33.8;
    boiler 53.6,21.4; bucket 51.4,21.8; hook_lamp 51,20.6;
    linen_line 53.4,25.6; wash_tub 54.6,29; soap_stack 54,34.8; linen_heap 48,34.6; barrel 55.4,30.4; basket 55,32 52.6,36; hook_lamp 47.2,28.6 50.8,24.6; ice_cluster 55,27; mooring 47.4,33.3; bucket 51,25; washboard 52,36.2;
    washhouse_b 48,3.2; linen_mast 53.4,3.6; hook_lamp 50.8,4; barrel 45.4,3.4;
    mangle 43.4,9.6; pump 47.4,7.6; linen_line 44.8,13; wash_tub 54,8.6; basket 53.6,14.6 43.6,14; linen_heap 53,9.8; soap_stack 51.6,15.6; barrel 54.2,15; hook_lamp 54,10.6 46.4,17; foam_pile 47,11; ice_cluster 43.6,11.4; bucket 52.4,8 46,16.2;`);
  A.strings = [ { x0: 14.6, y0: 6.2, x1: 24.8, y1: 4.6, kind: 'linen', sag: 14 }, { x0: 18.4, y0: 13.6, x1: 25.4, y1: 13.2, kind: 'lamps', sag: 9 }, { x0: 40.6, y0: 5, x1: 45, y1: 2.4, kind: 'linen', sag: 10, seed: 4 }, { x0: 41.8, y0: 28.2, x1: 47.6, y1: 27, kind: 'lamps', sag: 8, seed: 1 },
    { x0: 20, y0: 22.4, x1: 24.4, y1: 20.4, kind: 'linen', sag: 9, seed: 7 }, { x0: 42.4, y0: 22.4, x1: 47, y1: 20.8, kind: 'linen', sag: 8, seed: 11 } ];
  B.props = P(`
    washhouse_a 6,15.8; boiler 11.6,16.6; hook_lamp 9.2,16.6 3.4,16.8; soap_stack 13.4,16.8;
    linen_line 6.4,26; basket 4.6,24 13,25.4; wash_tub 12.6,19; linen_heap 11,26; mangle 4,19.2; bucket 13.4,19.4 9,26.4; ice_cluster 5.4,19.2; barrel 14,24; washboard 3.6,25; hook_lamp 4.2,18.4 14.2,19.2; foam_pile 8,24.6;
    linen_mast 20.4,13.6; hook_lamp 22.4,13; washhouse_b 30.6,13; barrel 33.4,13.2;
    pump 27.4,15.6; linen_line 21,28.6 29.6,27.6; mangle 31.4,18.4; wash_tub 19.4,20.4 32,21; linen_heap 19.6,18.2 32.4,26.6; basket 20,27 27,29.4; soap_stack 24.6,29.8 31,16.6; barrel 18.6,18.9; bucket 29.4,15.8 23,28.8; ice_cluster 32.6,19.2; hook_lamp 28.6,16.4 22,19.6; washboard 25.8,29.6; foam_pile 26,25;
    washhouse_a 24.6,2.7; hook_lamp 20.4,3.4 28.6,3.4; linen_heap 21,8.2; soap_stack 29.6,6.4; ice_cluster 20.2,6; barrel 21.4,7.6; basket 28,8.4; bucket 22.4,8.6;
    washhouse_a 37.4,2.6; boiler 43.6,3.2; hook_lamp 40.6,3.4 34.2,3.4; washhouse_b 47,2.8;
    linen_line 36,8.6; pump 38.6,6.8; wash_tub 35,12.6; basket 44.4,14 36.4,14; soap_stack 45.6,7.2; linen_heap 43.4,14.4 34.6,10; mangle 46.2,13; barrel 46.6,7.8; hook_lamp 42.4,14.6 37.4,14.6; bucket 40.6,6.8; washboard 34.4,8.4; ice_cluster 34,13.6;
    linen_mast 35,18.6; washhouse_b 45,18.8; hook_lamp 42.4,18.2;
    linen_line 36.6,23.4 44,29.2; wash_tub 37,31.4 47,27; mangle 46.6,32; linen_heap 36.6,34 45.6,24.6; basket 38,38.4 46.6,30; soap_stack 41,39.6 47.4,25.4; pump 46.4,22.6; bucket 37.4,29.6 44,38.6; barrel 36.8,25.9 45.2,37.4; ice_cluster 38.4,36.4; hook_lamp 36.4,27.4 45.6,34.4 38.2,21.4; washboard 47.2,28.4; foam_pile 42,35.6 39,24;
    linen_mast 54,5.8; hook_lamp 50.6,8.4 54.2,8.6 54.2,12.6; linen_heap 50.4,14; basket 54.6,14; ice_cluster 51.6,15; barrel 50.6,6.6; soap_stack 51.6,5.4; bucket 53.8,6.6`);
  B.strings = [ { x0: 14.6, y0: 17.4, x1: 19.6, y1: 17.2, kind: 'lamps', sag: 9 }, { x0: 32.8, y0: 21.6, x1: 37, y1: 21.2, kind: 'lamps', sag: 7, seed: 2 }, { x0: 12.6, y0: 11.8, x1: 19.4, y1: 8.6, kind: 'linen', sag: 12 }, { x0: 30.4, y0: 1.4, x1: 34, y1: 1, kind: 'linen', sag: 7, seed: 5 }, { x0: 46.6, y0: 6.4, x1: 51, y1: 5.8, kind: 'lamps', sag: 7 }, { x0: 33.6, y0: 11, x1: 36.6, y1: 11, kind: 'linen', sag: 5, seed: 9 } ];
  C.props = P(`tinpenny_bell 17,8.6; washhouse_a 10.4,4.9; boiler 15,5.3 21,5.3; washhouse_b 25.4,4.9; hook_lamp 7.4,5.4 13,5.6 23.2,5.6 28.4,5.4;
    linen_mast 6.4,12 28.4,13.4; linen_heap 7.6,17 27.6,18.6; hook_lamp 5.8,12.6 6.4,17.6 28,20; ice_cluster 6.6,19 29,16.6; soap_stack 29,11.6; barrel 28.8,10.4; bucket 7,16.2 28.2,11; basket 28.8,17.8; mooring 10.6,23 23.6,23; wash_tub 13.4,22.8; foam_pile 19,9 12,9`);
  C.strings = [ { x0: 8.4, y0: 6.4, x1: 16.4, y1: 6, kind: 'lamps', sag: 10 }, { x0: 18.6, y0: 6, x1: 26.6, y1: 6.4, kind: 'lamps', sag: 10, seed: 1 } ];
}
