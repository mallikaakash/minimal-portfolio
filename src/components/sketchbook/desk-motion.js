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
  // Clear the old steam, mug and handle behind the moving ice.
  patch("M953 676H1034L1032 880H979L970 855L980 825L953 776Z", -200, 500);
  patch(
    "M974 831L985 877H1066L1068 906L1090 915L1103 939L1104 972H973Z",
    -200,
    500,
  );
  patch("M929 969L1095 967L1106 1044L1085 1061H927Z", 0, -105);
  patch("M958 877H1048V965H962Z", -201, 506);
  // Rebuild the hoodie and desk below the pen and journal.
  patch("M452 770L487 764L544 875L495 882Z", 62, -15);
  patch("M441 856L550 844L579 931H431Z", -176, 69);
  patch("M410 926H835V969H408Z", 0, 136);
  patch("M349 1034L399 965L850 957L929 1066L923 1097H344Z", 0, -128);
  const cuff = "M388 948Q369 926 405 883Q445 843 473 882L478 963L412 977Z";
  mark(base, cuff, "#343344");
  mark(base, "M680 934Q792 830 838 909L852 959H686Z", "#3f3741");
  // A small amount of reflected light under the computer.
  mark(
    base,
    "M339 1085Q561 1070 929 1082L917 1109Q527 1116 347 1109Z",
    "#74441d60",
    null,
  );
  wash(
    base,
    "M345 1077L405 939Q408 933 420 934L850 938L929 1077L924 1099Q916 1106 888 1104L367 1105Q349 1105 345 1096Z",
    ["#535969", "#c4c6cf", "#828894"],
    [345, 1090],
    [928, 1090],
  );
  mark(
    base,
    "M350 1087L926 1088M397 1093L405 1093M416 1093L424 1093M437 1093L444 1093",
    null,
    ink,
    3,
  );
  mark(base, "M558 1090Q569 1101 586 1099H685Q703 1099 711 1090", "#535563");
  for (let j = 0; j < 5; j++) {
    for (let i = 0; i < 13; i++) {
      const x = 416 + i * 34 - j * 7,
        y = 958 + j * 17;
      base.fillStyle = "#39394a";
      base.fillRect(x, y, 30, 12);
    }
  }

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
  // Orthographic projection of the screen revolving around the front hinge.
  function mac(c, lift) {
    const angle = lift * 1.69,
      k = Math.sin(angle),
      depth = 0.426 * Math.cos(angle) + 0.905 * k;
    c.save();
    c.translate(637, 1087);
    c.scale(0.99 - 0.072 * lift, depth);
    c.drawImage(lid.canvas, -292, -358);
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
  function journal(c, fold, slide) {
    c.save();
    c.translate(
      646 - slide * 288,
      932 + slide * 87 - 30 * Math.sin(Math.PI * slide),
    );
    c.rotate(-slide * 0.066);
    mark(c, "M-291 154L-248 17L-5 14L3 155Z", "#794739");
    c.drawImage(page.canvas, -286, 0);
    // The fore edge travels in an arc as the right half closes over the left.
    const a = Math.PI * fold;
    c.save();
    c.transform(-Math.cos(a), -0.88 * Math.sin(a), 0, 1, 0, 0);
    if (fold < 0.5) {
      mark(c, "M-278 152L-241 12L-5 16L1 153Z", "#784237");
      c.drawImage(page.canvas, -287, 0);
    } else {
      wash(
        c,
        "M-283 138L-248 1Q-160 -4 -9 1L8 141Z",
        ["#254549", "#609087", "#284d52"],
        [-270, 52],
        [-39, 160],
      );
      mark(
        c,
        "M-266 128L-239 10L-23 9L-8 130ZM-47 1L-36 139",
        null,
        "#edcd87",
        3,
      );
      mark(c, "M-200 33L-88 34L-84 80L-204 78Z", "#fff4d8");
      mark(
        c,
        "M-184 51Q-171 46 -168 52L-159 47L-149 51L-132 47M-180 60L-109 58",
        null,
        "#4b4649",
        2,
      );
    }
    c.restore();
    c.restore();
  }
  const writingHand = new Path2D(
    "M380 910 Q395 858 444 860 L487 856 L461 794 Q451 766 475 770 Q484 768 496 795 L527 866 Q563 878 568 936 L562 946 L581 997 L557 977 L545 956 Q540 965 529 961 Q519 983 479 977 Q450 998 403 968 L383 954Z",
  );
  const palm = new Path2D(
    "M678 943Q691 897 738 885Q794 873 826 903L842 942L829 953Q787 951 760 960L740 955L726 960L711 954Q696 963 690 951Q678 953 678 943Z",
  );
  function reach(c, x, y, side, typing, t) {
    const start = side === 1 ? 830 : 400;
    const dx = x - start,
      dy = y - 925;
    if (Math.hypot(dx, dy) > 10) {
      const blend = ease(clamp((Math.hypot(dx, dy) - 10) / 30));
      c.save();
      c.globalAlpha = blend;
      c.translate(start, 925);
      c.rotate(Math.atan2(dy, dx));
      const length = Math.hypot(dx, dy);
      wash(
        c,
        `M-28 -41Q0 -64 ${length} -41Q${length + 18} 3 ${length} 44Q25 61 -28 38Q-48 8 -28 -41Z`,
        ["#94a5bd", "#67768e", "#36425a"],
        [0, -46],
        [0, 44],
      );
      for (let i = 2; i < 23; i += 6)
        mark(c, `M${length - i} -41q-11 40 2 83`, null, "#303142", 2);
      c.restore();
    }
    c.save();
    c.translate(x, y);
    c.scale(side, 1);
    c.translate(-830, -925);
    // Finger pads release and depress independently between short typing pauses.
    for (let i = 0; i < 4; i++) {
      const l = [676, 698, 722, 748][i],
        r = [698, 722, 748, 848][i];
      const tap =
        typing * Math.max(0, Math.sin(t * 18 + i * 1.7 + side * 3)) ** 4 * 9;
      c.save();
      c.beginPath();
      c.rect(l - 0.4, 862, r - l + 1, 120);
      c.clip();
      c.translate(0, tap);
      c.clip(palm);
      c.drawImage(paper.canvas, 670, 870, 183, 100, 670, 870, 183, 100);
      c.restore();
    }
    c.restore();
  }
  function write(c, t, release) {
    let a = t % 3.6,
      u = Math.min(1, a / 2.8);
    let x = 20 * u - 9 + 2 * Math.sin(t * 32),
      y = 4 * Math.sin(t * 27) + 2 * Math.cos(39 * t);
    if (a > 2.8) {
      x = 11 - (20 * (a - 2.8)) / 0.8;
      y = -13 * Math.sin(((a - 2.8) / 0.8) * Math.PI);
    }
    c.save();
    c.translate(402 + x * 0.38 + release * 39, 927 + y * 0.24 - 36 * release);
    c.rotate(y * 0.003 - 0.38 * release);
    c.scale(1 + x / 280, 1);
    c.translate(-402, -927);
    c.clip(writingHand);
    c.drawImage(paper.canvas, 0, 0);
    c.restore();
  }
  function pen(c, p) {
    c.save();
    c.translate(521 + 130 * p, 877 + 254 * p);
    c.rotate(0.71 * (1 - p) + 0.035 * p);
    wash(
      c,
      "M-115 -11L84 -10L100 0L84 11L-115 11Q-133 1 -115 -11Z",
      ["#101526", "#434157", "#151523"],
      [0, -11],
      [0, 11],
    );
    mark(c, "M83 -8L130 0L83 9Z", "#ecbd57");
    mark(c, "M-112 -10V10M-48 -11V10M75 -9V9M-108 -5H-56", null, "#e1b259", 4);
    mark(c, "M105 0L128 0", null, ink, 2);
    c.restore();
  }
  function face(c, t, focus) {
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
      c.translate(x + focus * 5 * Math.sin(t * 3), y - 9 * focus);
      c.scale(1, 1 - 0.94 * blink);
      c.beginPath();
      c.arc(0, 0, 11, 0, 7);
      c.fillStyle = "#291917";
      c.fill();
      c.restore();
    }
  }
  // The screen hides the keys from the front. Sleeve movement and short
  // ink strokes at each shoulder carry the rhythm of the keystrokes.
  const sleeve = new Path2D(
    "M235 812L219 740L309 727L415 711L447 821L389 839L323 857L314 822L274 813L279 814Z",
  );
  function typing(c, t, amount, beat) {
    c.save();
    c.clip(sleeve);
    c.drawImage(
      paper.canvas,
      212,
      701,
      265,
      151,
      212,
      701 - 10 * beat,
      265,
      151,
    );
    c.restore();
    for (const side of [-1, 1]) {
      const hit = Math.max(0, Math.sin(15 * t + side * 1.6));
      c.save();
      c.translate(side === 1 ? 922 : 296, 722);
      c.scale(side, 1);
      c.globalAlpha = amount * (0.15 + 0.85 * hit);
      mark(
        c,
        "M1 8Q-4 -9 3 -24M19 15Q26 0 40 -3M30 31L48 30",
        null,
        "#443237",
        5,
      );
      c.restore();
    }
  }
  // One reversible sequence keeps contact between the hand, cover and hinge.
  function draw(t) {
    const time = t % 14.8;
    const step = (start, duration) => ease(clamp((time - start) / duration));
    const phase = (start, duration, end) =>
      step(start, duration) - step(end, duration);
    const release = phase(3.6, 0.42, 14.38);
    const put = phase(4, 0.54, 13.84),
      fold = phase(4.63, 0.77, 13.04);
    const slide = phase(5.43, 0.7, 12.26),
      lift = phase(6.18, 0.91, 11.28);
    const type = phase(7.1, 0.24, 11);
    const grab = phase(5.87, 0.34, 12.15) - phase(6.86, 0.33, 11.09);
    const follow = Math.sin(Math.PI * slide);
    const rhythm = type * (Math.sin(t * 2.8) > 0.65 ? 0.05 : 1);
    ctx.drawImage(base.canvas, 0, 0);
    face(ctx, t, Math.max(lift, Math.sin(Math.PI * fold) * 0.45));
    if (!lift) mac(ctx, 0);
    journal(ctx, fold, slide);
    const letGo = phase(4.53, 0.28, 13.56);
    if (put > 0) pen(ctx, put);
    const liftHand = grab * (12 - 190 * Math.sin(lift * 1.68));
    const pulse = Math.sin(t * 15) * rhythm;
    reach(
      ctx,
      830 - fold * (1 - slide) * 190 - 25 * type - 56 * grab,
      925 - 118 * Math.sin(Math.PI * fold) + liftHand + 7 * pulse,
      1,
      rhythm,
      t,
    );
    if (put > 0) {
      reach(
        ctx,
        400 - 83 * follow + 40 * type + 156 * (put - letGo) + 35 * (1 - put),
        925 + 134 * follow + 175 * (put - letGo) - 62 * (1 - put) - 8 * pulse,
        -1,
        rhythm,
        t,
      );
    } else
      write(ctx, time > 14 ? time - 14.8 + 3.6 : Math.min(time, 3.6), release);
    if (type > 0) typing(ctx, t, rhythm, pulse);
    if (lift > 0) mac(ctx, lift);
    drink(ctx, t);
  }
  draw(0);
  const opening = surface();
  opening.drawImage(ctx.canvas, 0, 0);
  return { draw, opening: opening.canvas };
}
