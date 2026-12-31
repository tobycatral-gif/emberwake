// Prop dressing for chapter 5. Cabins stand on the raised decks; masts and gear hug the gunwales; the middle of every deck stays clear.
export function dress(A, B, C, P) {
  A.props = P(`
    oar_arch 10.5,44.6; post_lamp 5.6,44.6 15.6,44.6;
    deckhouse 11.8,30; lantern_mast 16.8,30; post_lamp 8,30.4;
    great_mast 6,35.4; post_lamp 7.6,34.2 18,39; barrels 17.6,33.6; coil 4.6,37.6; floats 14.6,40.2; pots 16.6,39.8; stove 12.6,34; capstan 7.4,39.6; bollard 18.4,34.4; sail_roll 9.8,33.8;
    wheelhouse 26.4,30; post_lamp 29.4,30.2;
    derrick 36.6,33.4; post_lamp 24.8,38.4 34.4,38.6; barrels 25,40.6; pots 31.6,41.4; coil 28.4,41.6; fish_crate 24.2,36.4 35.2,41; oars 27.4,33.6; floats 38.4,39.2; dinghy 32.4,33.8; bollard 38.6,35.2;
    lantern_mast 46.6,32; keel_house 48,32;
    post_lamp 47,36.2 53,38.6; barrels 53.4,35; pots 49.6,40.2; coil 46,39.6; stove 51.4,35;
    keel_house 26.6,15; lantern_mast 30,15.2;
    great_mast 36.4,18.6; post_lamp 22.6,19.2 40.8,20.2 30,24.8; oars 33.6,17.6; capstan 40.4,23; barrels 23.4,24.8; sail_roll 27,25.2; coil 38.6,24.4; floats 32.6,18.6; fish_crate 22,24; pots 39.4,18.8;
    deckhouse 11.6,16;
    coil 3.6,20.4; post_lamp 14.4,19.6 5,25; net_rack 11.4,20; barrels 15,25.4; coil 9.4,26; floats 6.4,25.8; fish_crate 14.6,18.8; stove 8.4,19.4; pots 11.6,26;
    wheelhouse 12,3; post_lamp 16.8,3.2;
    great_mast 5.8,6.8; post_lamp 3.4,8 17.6,5.8 13.6,12; sail_roll 12.6,12.2; barrels 18.4,11.4; oars 14.4,6.2; capstan 9.6,12; coil 17,11.8; fish_crate 11.4,6; dinghy 4.6,10.8; pots 16,6.2;
    deckhouse 30.6,2; keel_house 38.2,2; derrick 42.8,2.2; post_lamp 27.2,2.4 34.4,2.4;
    great_mast 48.4,5.4; post_lamp 26,10.4 38.4,12 50.6,9.6; barrels 26.2,5.4; pots 34,12; floats 41.6,12; coil 44.6,11.8; net_rack 37.4,6; fish_crate 40.6,5.8 30.4,5.6; sail_roll 45.4,5.6; oars 35.4,12.4; stove 46.4,11.4; capstan 43,5.8;
    great_mast 51,20.6; barrels 48.6,19.8; coil 53,21.6; pots 49,23.4; post_lamp 53,19.4`);
  A.strings = [ { x0: 18.4, y0: 28, x1: 25, y1: 27, kind: 'flags', sag: 12 }, { x0: 38, y0: 33, x1: 46.2, y1: 29.4, kind: 'lamps', sag: 10, seed: 2 }, { x0: 13.8, y0: 15, x1: 23.4, y1: 14, kind: 'flags', sag: 12, seed: 4 }, { x0: 17.4, y0: 1.6, x1: 28, y1: 0.6, kind: 'lamps', sag: 12, seed: 1 }, { x0: 40, y0: 17.8, x1: 48.6, y1: 17.8, kind: 'linen', sag: 14, seed: 6 }, { x0: 44, y0: -1.4, x1: 49.6, y1: 0.8, kind: 'flags', sag: 8, seed: 3 } ];
  B.props = P(`
    deckhouse 10,30; keel_house 18.4,30; post_lamp 14.2,30.4; lantern_mast 22,30;
    bell_frame 12,33.8; post_lamp 9.6,34 15.6,34 22.6,39.6; barrels 6.4,40.2; sail_roll 11,41; coil 14.6,41; floats 17.4,40.8; stove 18.6,33.8; pots 8.8,41; fish_crate 21.6,33.8; oars 6.2,34.2;
    wheelhouse 32.4,31; post_lamp 35.4,31.2;
    great_mast 42.6,34.4; post_lamp 30.4,34 37.4,41.6 43,40; barrels 40.4,33.8; coil 35,42; pots 39.6,41.8; capstan 41.6,40.4; fish_crate 30,40.6; sail_roll 33.4,42.4; floats 41,42;
    lantern_mast 51,36; barrels 53.4,38.6; coil 50,40; post_lamp 54,36.6; pots 51.6,40;
    deckhouse 30.4,16; derrick 34.4,16.2;
    great_mast 38.4,19; post_lamp 25.4,18.8 41,22 32,26; net_rack 33.6,19.4 29,26; barrels 36.6,18.2; coil 35,26; pots 24.4,25.8; floats 39.4,24.6; capstan 40.4,19.6; fish_crate 26.4,26.2; oars 28.6,19.2;
    keel_house 11.6,17;
    lantern_mast 14.8,17; post_lamp 8.4,20.2 14.6,25.4 4,24; barrels 7.6,25.6; sail_roll 11,26; coil 5.6,25; floats 9.6,25.8; pots 11,20; stove 15.4,20;
    wheelhouse 14,3; deckhouse 19,3; post_lamp 11.6,3.4;
    derrick 22.2,3.2; net_rack 15,6 14,12; post_lamp 8,10.6 21.4,6 18.4,12.2; great_mast 8.4,8; barrels 24.8,11.6; sail_roll 20.8,12; coil 10.6,11.6; pots 17.6,6; floats 8.8,11.6; fish_crate 24.6,5.6;
    keel_house 36.4,2; wheelhouse 42.4,2; lantern_mast 33.4,2.2; post_lamp 39.6,2.4;
    great_mast 49,5; post_lamp 32.4,5.2 44.4,11 36,11.2 50.4,8.4; oars 41.6,5.6; barrels 32.4,10.8; pots 38.6,11; coil 41,11.2; capstan 39.4,5.6; sail_roll 34.6,11.2; fish_crate 46,5.4; floats 50,9.8;
    wheelhouse 54,16; 
    lantern_mast 46,19.6; post_lamp 50.4,19.4 46,24.6 55.4,26.6; barrels 55.6,19.8; stove 51.8,19.6; pots 47.6,27.4; coil 50.6,27.4; floats 53.4,27.4; sail_roll 50.8,25.8; bollard 55.6,21`);
  B.strings = [ { x0: 23, y0: 28, x1: 31, y1: 27.8, kind: 'lamps', sag: 12 }, { x0: 17, y0: 17.4, x1: 27.4, y1: 14.6, kind: 'flags', sag: 13, seed: 2 }, { x0: 22.6, y0: 1.8, x1: 33.4, y1: -1.2, kind: 'flags', sag: 13, seed: 5 }, { x0: 43.8, y0: 33.4, x1: 50.8, y1: 32.4, kind: 'linen', sag: 12, seed: 3 }, { x0: 43.4, y0: 17, x1: 46, y1: 16, kind: 'lamps', sag: 5, seed: 1 } ];
  C.props = P(`
    bell 17.6,8.8; deckhouse 12.6,6; wheelhouse 22.6,6; great_mast 17.6,5.6; post_lamp 9.6,6.4 25.4,6.4;
    post_lamp 15.4,9 20,9; pots 10.4,21.6; coil 13,21.8; floats 25,21.6; sail_roll 21,21.8; fish_crate 17,21.8;
    lantern_mast 32.4,11; capstan 33,16.6; post_lamp 30.6,14 30.6,19.6; barrels 32,18.4; coil 31.4,20.4; floats 34,14.4;
    post_lamp 5,10.4 5,20.4; barrels 3.6,10.6; coil 3,20.4; pots 3.4,19.4; bollard 1.8,20`);
  C.strings = [ { x0: 11, y0: 3.4, x1: 17.4, y1: 0.6, kind: 'flags', sag: 7 }, { x0: 18, y0: 0.6, x1: 28.6, y1: 4.8, kind: 'flags', sag: 9, seed: 3 } ];
}
