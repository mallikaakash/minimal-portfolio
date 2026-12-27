import { clamp, ease } from "./lettering";

// Coordinates match the pen strokes in art.js. Cache the paper, grain and
// unmoving desk once so the animation only repaints moving layers.
export function deskMotion(ctx, source) {
  function surface(w = 1312, h = 1199) {
    const el = document.createElement("canvas");
    el.width = w;
    el.height = h;
    return el.getContext("2d");
  }
  const paper = surface(),
    base = surface(),
    grain = surface(180, 180);
  let seed = 347;
  const rand = () =>
    (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
  const ink = "#392d32";
  function mark(c, d, fill, stroke = ink, width = 3) {
    const path = new Path2D(d);
    c.lineCap = "round";
    c.lineJoin = "round";
    if (fill) {
      c.fillStyle = fill;
      c.fill(path);
    }
    if (stroke) {
      c.strokeStyle = stroke;
      c.lineWidth = width;
      c.stroke(path);
    }
    return path;
  }
  function wash(c, d, colors, from, to) {
    const g = c.createLinearGradient(...from, ...to);
    colors.forEach((col, i) => g.addColorStop(i / (colors.length - 1), col));
    const shape = mark(c, d, g);
    c.save();
    c.clip(shape);
    c.fillStyle = c.createPattern(grain.canvas, "repeat");
    c.fill(shape);
    c.restore();
  }
  for (let i = 0; i < 7600; i++) {
    grain.fillStyle = rand() < 0.5 ? "#69473019" : "#ffffff37";
    grain.fillRect(rand() * 180, rand() * 180, 1 + rand() * 3, 1 + rand() * 2);
  }
  // Skin lighting in the character layer, preserving dark pen lines and blush.
  paper.drawImage(source, 0, 0);
  const skin = paper.getImageData(378, 310, 525, 680);
  for (let i = 0; i < skin.data.length; i += 4) {
    const x = 378 + ((i / 4) % 525),
      y = 310 + Math.floor(i / 4 / 525);
    if (y > 705 && (y < 856 || (x > 569 && x < 675) || x > 846)) continue;
    const px = skin.data,
      r = px[i],
      g = px[i + 1],
      b = px[i + 2];
    const light =
      clamp((r - 132) / 85) * clamp((r - b - 12) / 70) * clamp((r - g) / 25);
    px[i] += 8 * light;
    px[i + 1] += 21 * light;
    px[i + 2] += 32 * light;
  }
  paper.putImageData(skin, 378, 310);
  base.drawImage(paper.canvas, 0, 0);
  function patch(d, x, y) {
    base.save();
    base.clip(new Path2D(d));
    base.drawImage(paper.canvas, x, y);
    base.restore();
  }
  // Rebuild the hoodie and desk below the pen and journal.
  patch("M452 770L487 764L544 875L495 882Z", 62, -15);
  patch("M441 856L550 844L579 931H431Z", -176, 69);
  patch("M410 926H835V969H408Z", 0, 136);
  patch("M488 861L542 849L603 953H484Z", -128, 75);
  const cuff = "M388 948Q369 926 405 883Q445 843 473 882L478 963L412 977Z";
  mark(base, cuff, "#343344");
  // Separate the desk from the character so the shoulders can turn while the
  // books, plant and tabletop stay put. The notebook covers the desk seam.
  const desk = surface();
  desk.fillStyle = "#fff";
  desk.fillRect(0, 0, 1312, 1199);
  desk.drawImage(paper.canvas, 0, 1105, 1312, 94, 0, 1105, 1312, 94);
  desk.drawImage(paper.canvas, 0, 1106, 1312, 33, 0, 970, 1312, 139);
  desk.drawImage(paper.canvas, 1034, 680, 278, 519, 1034, 680, 278, 519);
  const torso = new Path2D(
    "M160 0H1032V510L904 608L899 661L832 722L798 848L788 969L415 974L314 971L210 835Z",
  );
  const stack = new Path2D(
    "M0 805L148 799L285 830L268 874L285 893L328 902L316 946L330 973L351 993L341 1037L351 1058L189 1108L0 1060Z",
  );
  // Continue the hoodie behind the elbow, removing the original painted hand.
  patch("M654 889L798 837L806 981H646Z", 0, 118);

  // A glass of iced coffee, with a bent straw, marbled milk and ice at the surface.
  const glass = surface(202, 368);
  glass.translate(-916, -699);
  mark(
    glass,
    "M944 1048Q1015 1026 1096 1044Q1082 1066 969 1063Z",
    "#55392255",
    null,
  );
  wash(
    glass,
    "M931 843Q1004 817 1078 842L1061 1038Q1009 1073 947 1041Z",
    ["#c0d6d9", "#fffef7", "#ecdec6", "#aec1cc"],
    [930, 840],
    [1080, 840],
  );
  wash(
    glass,
    "M938 870Q1001 836 1071 869L1054 1032Q1008 1055 954 1032Z",
    ["#532f29", "#965437", "#d18b55", "#f5d4a2", "#d69d66"],
    [985, 857],
    [1007, 1047],
  );
  mark(
    glass,
    "M943 916C1004 976 1028 894 1065 906Q1029 937 1049 953C1057 985 998 943 1022 1014C965 980 1004 948 943 916Z",
    "#ffe1b28f",
    null,
  );
  mark(
    glass,
    "M942 873Q999 846 1067 867Q1021 895 942 873Z",
    "#512f27",
    "#f8cd91",
    4,
  );
  mark(
    glass,
    "M989 874L956 756L915 733L921 720L968 745L1006 875Z",
    "#498d91",
    ink,
    3,
  );
  mark(glass, "M920 725L963 750L995 863", null, "#daf2e7", 3);
  for (const [x, y, angle] of [
    [965, 870, 0.37],
    [1014, 861, -0.24],
    [1043, 872, 0.3],
    [984, 893, -0.19],
    [1026, 902, 0.29],
  ]) {
    glass.save();
    glass.translate(x, y);
    glass.rotate(angle);
    mark(
      glass,
      "M-17 -11Q-17 -19 -7 -17L15 -15Q22 -13 19 4L14 14Q6 19 -15 13Z",
      "#f5e6ceab",
      "#835840",
      2,
    );
    mark(glass, "M-12 3L-10 -10L7 -10M12 5L9 10", null, "#fffbef", 4);
    glass.restore();
  }
  mark(
    glass,
    "M931 842C936 823 1071 821 1078 842C1074 863 947 862 931 842ZM950 1040Q1005 1060 1059 1038",
    null,
    ink,
    2,
  );
  mark(
    glass,
    "M942 855L954 978M1066 881L1055 1008M966 1038Q991 1046 1016 1043",
    null,
    "#fffce5cc",
    5,
  );
  for (let i = 0; i < 33; i++) {
    const x = 956 + rand() * 96,
      y = 881 + rand() * 139;
    mark(
      glass,
      "M" + x + " " + y + " q-6 11 2 9q5 -2 -2 -9",
      "#fff6e896",
      "#71493480",
      1.3,
    );
  }
  function drink(c, t) {
    c.drawImage(glass.canvas, 916, 699);
    for (let i = 0; i < 3; i++) {
      const f = (t / 6 + i * 0.367) % 1;
      c.save();
      c.translate(958 + i * 41, 902 + ((60 * i) % 87) + ease(f) * 62);
      c.globalAlpha = Math.sin(Math.PI * f);
      mark(c, "M0 -8Q-10 7 0 6Q9 6 0 -8", "#fff7dfbd", "#815139", 1.5);
      mark(c, "M-3 1L-2 -2", null, "white", 3);
      c.restore();
    }
  }
  const lid = surface(585, 360);
  wash(
    lid,
    "M12 353L3 24Q1 4 23 4Q270 1 560 5Q582 4 581 28L573 343Q573 356 557 355L26 356Q15 356 12 353Z",
    ["#9da8bc", "#dae1e8", "#b8c2d1", "#8896ac"],
    [106, 5],
    [344, 367],
  );
  mark(
    lid,
    "M15 328L7 27Q6 8 24 10L552 9M565 338L575 24",
    null,
    "#fffdf5a6",
    4,
  );
  mark(lid, "M12 347Q221 351 565 347L565 353L20 355Z", "#758297", "#47414b", 2);
  for (let i = 0; i < 65; i++) {
    const x = 15 + rand() * 533,
      y = 22 + rand() * 315;
    mark(
      lid,
      "M" + x + " " + y + "l" + (6 + rand() * 17) + " " + -rand() * 14,
      null,
      "#34354e27",
      1.5,
    );
  }
  mark(
    lid,
    "M294 155C273 149 245 152 248 187C250 203 263 232 276 230Q293 223 307 229Q325 235 338 202C315 190 319 171 333 163Q321 147 294 155ZM293 147Q292 126 315 121Q315 143 293 147",
    "#394055",
    "#282836",
    2,
  );
  const tools = surface();
  tools.translate(21, 0);
  // Keyboard recedes toward the right. The screen is a foreground layer:
  // fingers pass behind its near edge while the case remains fixed.
  mark(tools, "M733 968L1054 910L1263 1029L881 1112Z", "#55331c55", null);
  wash(
    tools,
    "M721 964L1052 900L1254 1020L874 1103L721 979Z",
    ["#97a3b3", "#d2d8df", "#77869a"],
    [860, 940],
    [900, 1100],
  );
  mark(tools, "M723 965L875 1090L1250 1018M748 986L768 1002", null, ink, 3);
  tools.save();
  tools.transform(1, -0.18, 1.1, 0.88, 749, 966);
  for (let row = 0; row < 5; row++)
    for (let k = 0; k < 12; k++) {
      tools.fillStyle = "#303544";
      tools.fillRect(k * 21, row * 14, 18, 11);
    }
  mark(tools, "M89 77H182V117H89Z", "#b3bfce", "#697484", 1.6);
  tools.restore();
  function screen(c) {
    c.save();
    c.transform(0.65, -0.132, 0.07, 0.85, 870, 795);
    c.drawImage(lid.canvas, 0, 0);
    c.restore();
  }
  const page = surface(288, 158);
  wash(
    page,
    "M6 143L42 18Q180 -7 287 13L287 148Q231 119 6 143Z",
    ["#ebc599", "#fffcf3", "#fff5dd"],
    [0, 130],
    [260, 97],
  );
  for (let j = 0; j < 6; j++)
    for (let x = 47; x < 222; x += 33 + rand() * 34) {
      const y = 34 + j * 15 + Math.sin(x / 42) * 4;
      mark(
        page,
        "M" + x + " " + y + "q7 -5 12 -1l6 -3 6 3 9 -4",
        null,
        "#71524ac4",
        1.8,
      );
    }
  mark(
    page,
    "M15 139Q161 113 281 143M10 143Q170 122 275 148",
    null,
    "#98796b",
    2,
  );
  tools.save();
  tools.translate(564, 940);
  tools.scale(0.85, 1);
  mark(
    tools,
    "M-291 154L-248 17L244 14L289 153L12 155L-2 162L-24 155Z",
    "#794739",
  );
  tools.drawImage(page.canvas, -286, 0);
  tools.scale(-1, 1);
  tools.drawImage(page.canvas, -287, 0);
  tools.restore();
  const writingHand = new Path2D(
    "M380 910 Q395 858 444 860 L487 856 L461 794 Q451 766 475 770 Q484 768 496 795 L527 866 Q563 878 568 936 L562 946 L581 997 L557 977 L545 956 Q540 965 529 961 Q519 983 479 977 Q450 998 403 968 L383 954Z",
  );
  const palm = new Path2D(
    "M678 943Q691 897 738 885Q794 873 826 903L842 942L829 953Q787 951 760 960L740 955L726 960L711 954Q696 963 690 951Q678 953 678 943Z",
  );
  // Draw and texture each link just once in its local, unrotated space.
  // The pivot distance is fixed even when a wrist is at the edge of the desk.
  const upperLength = 156,
    foreLength = 150;
  function sleeve(length, cuff) {
    const layer = surface(length + 170, 186);
    layer.translate(85, 93);
    const shape = cuff
      ? "M-45 -57Q-30 -91 37 -84L104 -72Q135 -77 144 -58L152 54Q146 78 126 75L32 87Q-51 85 -66 39Q-87 -26 -45 -57Z"
      : "M-32 -74Q-71 -52 -73 9Q-61 73 -13 79L137 78Q222 74 225 5Q219 -77 150 -79Q128 -92 96 -74Q16 -89 -32 -74Z";
    wash(
      layer,
      shape,
      ["#a4b2c8", "#8999b0", "#657690", "#40516c"],
      [10, -80],
      [16, 83],
    );
    layer.save();
    layer.clip(new Path2D(shape));
    layer.globalAlpha = 0.48;
    layer.drawImage(
      paper.canvas,
      330,
      655,
      109,
      144,
      -75,
      -92,
      length + 155,
      186,
    );
    layer.restore();
    mark(
      layer,
      "M12 -76Q43 -68 67 -33M45 -66L57 -43M66 71Q92 57 102 32M85 64L103 52",
      null,
      "#303144",
      2.4,
    );
    if (cuff) {
      wash(
        layer,
        "M104 -70Q149 -80 161 -50Q185 -8 161 56Q152 78 112 74Q142 14 104 -70Z",
        ["#94a3b8", "#455570"],
        [145, -58],
        [155, 64],
      );
      for (let i = -56; i < 67; i += 12) {
        const x = 128 - (i * i) / 185;
        mark(layer, `M${x} ${i}l39 -3`, null, "#39435a", 2.5);
      }
    }
    return layer.canvas;
  }
  const upper = sleeve(upperLength, false),
    fore = sleeve(foreLength, true);
  function link(c, part, x, y, angle) {
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    c.drawImage(part, -85, -93);
    c.restore();
  }
  function arm(c, sx, sy, wx, wy, tap) {
    // Two-link inverse kinematics, with the elbow always outside the torso.
    const dx = wx - sx,
      dy = wy - sy,
      dist = Math.hypot(dx, dy);
    const angle =
      Math.atan2(dy, dx) -
      Math.acos(
        Math.min(
          1,
          (dist * dist + upperLength ** 2 - foreLength ** 2) /
            (2 * dist * upperLength),
        ),
      );
    const ex = sx + upperLength * Math.cos(angle),
      ey = sy + upperLength * Math.sin(angle);
    const bend = Math.atan2(wy - ey, wx - ex);
    link(c, upper, sx, sy, angle);
    link(c, fore, ex, ey, bend);
    c.save();
    c.translate(
      ex + foreLength * Math.cos(bend),
      ey + foreLength * Math.sin(bend),
    );
    c.rotate((bend - 2.12) * 0.36 + 0.093 * tap);
    c.translate(-830, -925);
    c.clip(palm);
    c.drawImage(paper.canvas, 670, 870, 183, 100, 670, 870, 183, 100);
    c.restore();
  }
  function write(c, t, pause, think) {
    const a = t % 3.6,
      stroke = 1 - pause;
    const sweep = clamp(a / 2.8) - ease(clamp((a - 2.8) / 0.8));
    const x =
      (sweep * 22 - 11 + Math.sin((Math.PI * 34 * a) / 3.6) * 2) * stroke;
    const y =
      (4 * Math.sin((Math.PI * 30 * a) / 3.6) +
        2 * Math.cos((Math.PI * 44 * a) / 3.6) -
        15 * Math.sin(Math.PI * clamp((a - 2.8) / 0.8))) *
      stroke;
    c.save();
    c.translate(402 + x, 927 + y - 9 * pause);
    c.rotate(y * 0.003 - 0.29 * pause - 0.15 * think);
    c.translate(-402, -927);
    c.clip(writingHand);
    c.drawImage(paper.canvas, 0, 0);
    c.restore();
  }
  function face(c, t, focus, lookDown) {
    const blink = clamp(1 - Math.abs(((t + 2.35) % 3.5) - 3.25) * 9);
    for (const [x, y] of [
      [569, 538],
      [713, 551],
    ]) {
      c.save();
      c.translate(x, y);
      c.beginPath();
      c.arc(0, 0, 15, 0, 7);
      c.clip();
      c.drawImage(paper.canvas, x - 16, y - 46, 32, 32, -16, -16, 32, 32);
      c.restore();
      c.save();
      c.translate(
        x + focus * (15 + 3 * Math.sin(t * 3)),
        y - 6 * focus + 5 * lookDown,
      );
      c.scale(1, 1 - 0.94 * blink);
      c.beginPath();
      c.arc(0, 0, 11, 0, 7);
      c.fillStyle = "#291917";
      c.fill();
      c.restore();
    }
  }
  function draw(t) {
    const time = t % 14.8;
    const step = (start, duration) => ease(clamp((time - start) / duration));
    // Finish a word, glance at the screen, then follow with shoulder and hand.
    // On return the gaze drops first. The hand lingers over the trackpad while
    // the pen finds the next line, then settles on the page after writing starts.
    const gaze = step(3.42, 0.48) - step(9.5, 0.55);
    const pause = step(3.62, 0.59) - step(10.64, 0.82);
    const turn = step(3.85, 1.33) - step(9.91, 1.48);
    const reach = step(4.22, 1.12);
    const back = step(10.96, 1.3);
    const pad = step(8.76, 0.73) - step(11.12, 0.91);
    const think = Math.sin(Math.PI * step(9.95, 0.96));
    const nod = Math.sin(Math.PI * step(9.59, 0.82));
    const taps =
      step(5.35, 0.2) - step(6.71, 0.25) + step(7.53, 0.2) - step(8.61, 0.22);
    const beat =
      taps * Math.pow(0.5 + 0.5 * Math.sin(t * 20 + Math.sin(9 * t)), 3);
    const lean = 0.098 * turn - 0.029 * nod + 0.006 * taps * Math.sin(4 * t);
    const pivotX = 402,
      pivotY = 927;
    ctx.drawImage(desk.canvas, 0, 0);
    ctx.save();
    ctx.translate(pivotX, pivotY);
    ctx.rotate(lean);
    ctx.translate(-pivotX, -pivotY);
    ctx.clip(torso);
    ctx.drawImage(base.canvas, 0, 0);
    face(ctx, time, gaze, nod);
    ctx.restore();
    // Rotate the shoulder around the same planted pen wrist as the hoodie.
    const sx = pivotX + 409 * Math.cos(lean) + 176 * Math.sin(lean);
    const sy = pivotY + 409 * Math.sin(lean) - 176 * Math.cos(lean);
    const wx =
      807 + 157 * (reach - back) - 33 * pad + 12 * Math.sin(time * 4) * taps;
    const wy =
      948 -
      7 * (reach - back) +
      39 * pad -
      49 * Math.sin(Math.PI * reach) -
      32 * Math.sin(Math.PI * back) -
      9 * beat -
      6 * taps;
    ctx.drawImage(tools.canvas, 0, 0);
    arm(ctx, sx, sy, wx, wy, beat);
    write(ctx, time < 8 ? time : time - 7.6, pause, think);
    screen(ctx);
    if (beat > 0.04) {
      ctx.save();
      ctx.globalAlpha = beat * 0.88;
      mark(
        ctx,
        "M861 785L852 760M846 797L821 782M839 811L823 809",
        null,
        ink,
        4,
      );
      ctx.restore();
    }
    ctx.save();
    ctx.clip(stack);
    ctx.drawImage(paper.canvas, 0, 0);
    ctx.restore();
    ctx.save();
    ctx.translate(-578, 161);
    ctx.scale(0.88, 0.88);
    drink(ctx, (time * 12) / 14.8);
    ctx.restore();
  }
  draw(0);
  const opening = surface();
  opening.drawImage(ctx.canvas, 0, 0);
  return { draw, opening: opening.canvas };
}
