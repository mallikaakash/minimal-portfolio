import { deskMotion } from "./desk-motion";
import { clamp, ease } from "./lettering";
export function createArt(canvas, original, shelfArt, wash) {
  const { draw, opening: windowDesk } = deskMotion(
    canvas.getContext("2d"),
    original,
  );
  function brushwork(w, h, random) {
    const mask = document.createElement("canvas");
    mask.width = w;
    mask.height = h;
    const m = mask.getContext("2d"),
      swipes = [],
      R = random;
    function paint(x, y, a, len, size, when, opacity, dur) {
      const dx = Math.cos(a),
        dy = Math.sin(a),
        bend = (R() - 0.5) * size * 1.2;
      const f = (u, v) => [
        x + dx * u * len - dy * (v * size + bend * (1 - u * u)),
        y + dy * u * len + dx * (v * size + bend * (1 - u * u)),
      ];
      for (let j = 0; j < 24; j++) {
        const v = (R() - 0.5) * 0.94,
          weight = (j < 5 ? 0.23 : 0.016) + R() * (j < 5 ? 0.24 : 0.1),
          p = f(-1 + 0.24 * R(), v),
          q = f(1 - 0.28 * R(), v + 0.08 * R()),
          mid = f(R() * 0.44 - 0.22, v + 0.19 * (R() - 0.5));
        swipes.push({
          p,
          q,
          mid,
          size: size * weight,
          when: when + 0.06 * R(),
          opacity: opacity * (0.4 + 0.6 * R()),
          dur: dur * (0.82 + 0.28 * R()),
        });
      }
    }
    const zones =
      w > 1500
        ? [
            [485, 418],
            [1195, 192],
            [1720, 408],
            [957, 556],
            [244, 519],
            [1480, 365],
            [768, 215],
          ]
        : [
            [593, 253],
            [369, 838],
            [1151, 844],
            [758, 507],
            [179, 970],
            [867, 804],
            [568, 1089],
            [830, 267],
          ];
    zones.forEach(([x, y], k) => {
      const tilt = R() * 1.4 - 1.2;
      for (let j = 0; j < 9; j++) {
        const a =
          tilt + (j % 3 === 1 ? 1.3 : -0.3) + 0.7 * R() + (j % 2) * Math.PI;
        paint(
          x + (R() - 0.5) * 245,
          y + (R() - 0.5) * 297,
          a,
          124 + 145 * R(),
          46 + R() * 123,
          (k % 3) * 0.11 + j * 0.117 + R() * 0.14,
          0.26 + R() * 0.36,
          0.32 + 0.28 * R(),
        );
      }
    });
    for (let j = 0; j < 2; j++)
      for (let y = -50; y < h + 260; y += 122) {
        const flip = R() < 0.5 ? 1 : -1;
        paint(
          w / 2,
          y,
          Math.PI * (flip == -1 ? 1 : 0) + (j ? -0.32 : 0.28),
          w * 0.86,
          230,
          1.03 + j * 0.31 + 0.27 * R(),
          0.57,
          0.53,
        );
      }
    swipes.sort((a, b) => a.when - b.when);
    return (dest, image, t) => {
      if (t <= 0) return;
      m.clearRect(0, 0, w, h);
      m.lineCap = "round";
      m.strokeStyle = "white";
      for (const z of swipes) {
        if (t < z.when) break;
        const u = clamp((t - z.when) / z.dur),
          v = 1 - u;
        const qx = z.p[0] * v + z.mid[0] * u,
          qy = z.p[1] * v + z.mid[1] * u;
        m.lineWidth =
          z.size * (0.5 + 0.5 * u + 0.35 * clamp(t - z.when - z.dur));
        m.globalAlpha = z.opacity * (0.6 + 0.4 * u);
        m.beginPath();
        m.moveTo(...z.p);
        m.quadraticCurveTo(
          qx,
          qy,
          v * qx + u * (v * z.mid[0] + u * z.q[0]),
          v * qy + u * (v * z.mid[1] + u * z.q[1]),
        );
        m.stroke();
      }
      if (t > 1.97) {
        m.globalAlpha = ease(clamp((t - 1.97) / 0.41));
        m.fillStyle = "#fff";
        m.fillRect(0, 0, w, h);
      }
      m.globalAlpha = 1;
      m.globalCompositeOperation = "source-in";
      m.drawImage(image, 0, 0, w, h);
      m.globalCompositeOperation = "source-over";
      dest.drawImage(mask, 0, 0);
    };
  }
  function studio(books) {
    const original = books ? shelfArt : windowDesk,
      target = books ? wash : canvas,
      W = books ? 1983 : 1312,
      H = books ? 793 : 1199;
    if (books) {
      target.width = W;
      target.height = H;
    }
    const ctx = target.getContext("2d");

    const strokes = [],
      ns = "http://www.w3.org/2000/svg";
    let r = 2171;
    const R = () =>
      (r = (Math.imul(r, 1664525) + 1013904223) >>> 0) / 4294967296;
    const path = document.createElementNS(ns, "path");
    const lead = "#443d3d",
      ink = "#171828",
      indigo = "#243951";
    function trace(start, duration, d, width, alpha, col = ink, rough = 2) {
      path.setAttribute("d", d);
      if (d.indexOf("M", 1) > 0) {
        const subs = d.split(/(?=M)/),
          span = duration / subs.length;
        subs.forEach((segment, j) =>
          trace(start + j * span, span, segment, width, alpha, col, rough),
        );
        return;
      }
      const L = path.getTotalLength(),
        n = Math.max(3, Math.ceil(L / 4)),
        pts = [];
      let a = R() * 8,
        drift = R() * 3,
        phase = R() * 7;
      for (let i = 0; i <= n; i++) {
        const f = i / n,
          p = path.getPointAtLength(L * f),
          pressure =
            Math.pow(Math.sin(Math.PI * f), 0.34) *
            (0.81 + 0.24 * Math.sin(f * 9 + phase) + 0.2 * R());
        pts.push([
          p.x + rough * (Math.sin(a + i * 0.23) * 0.37 + R() - 0.5),
          p.y + rough * (Math.cos(drift + i * 0.22) * 0.46 + R() - 0.5),
          width * (0.15 + pressure),
          alpha * (0.43 + 0.65 * R()),
        ]);
      }
      strokes.push({ start, duration, pts, col });
    }
    function series(time, dur, defs, width = 3.6, alpha = 0.94) {
      let weights = defs.map((s) => {
          path.setAttribute("d", s);
          return Math.sqrt(path.getTotalLength()) + 5;
        }),
        total = weights.reduce((a, b) => a + b);
      defs.forEach((d, i) => {
        const part = (dur * weights[i]) / total;
        trace(time, part * 0.87, d, width, alpha, ink, 1.8);
        trace(time + 0.07 + R() * 0.2, part, d, width * 0.52, 0.53, lead, 5);
        if (R() < 0.53)
          trace(time + 0.17, part * 0.8, d, 1.3, 0.47, indigo, 10);
        time += part;
      });
    }
    const oval = (x, y, a, b) =>
      "M" +
      (x - a) +
      " " +
      y +
      "a" +
      a +
      " " +
      b +
      " 7 1 1 " +
      2 * a +
      " 0a" +
      a +
      " " +
      b +
      " 7 1 1 " +
      -2 * a +
      " 0";
    if (!books) {
      [
        oval(637, 363, 307, 286),
        oval(642, 410, 203, 245),
        "M694 15Q598 523 648 786",
        "M281 462Q647 552 1033 566",
        "M178 962L1280 981",
        "M9 1091L1296 1063",
        "M176 847L599 591L1031 897",
        "M452 454Q543 388 809 472",
      ].forEach((d, i) => {
        trace(i * 0.067, 0.28 + R() * 0.43, d, 2.3, 0.3, lead, 4);
        trace(0.22 + i * 0.087, 0.43, d, 1.1, 0.27, lead, 12);
      });
      series(
        0.14,
        2.18,
        [
          "M351 449Q262 389 353 301Q385 142 481 166C591 123 606-31 740 115Q835 86 855 178",
          "M340 306C250 219 360 161 460 187Q366 181 425 98",
          "M558 41C438 45 438 215 580 102Q478 153 513 65",
          "M628 19C697-8 760 44 736 112C835 24 952 99 856 211",
          "M846 206C924 154 963 314 1025 201C1025 271 969 295 925 247Q1013 328 995 391",
          "M962 301Q1040 350 966 398Q983 456 922 463Q904 499 887 507",
          "M812 530Q844 426 793 369Q793 302 832 356Q844 401 897 390Q824 471 792 354",
          "M289 309Q254 386 354 336Q283 419 365 437Q380 488 408 469",
          "M457 501Q419 387 508 370Q438 427 498 461Q466 472 450 441",
          "M467 241C419 361 583 360 649 277C596 312 481 301 467 241",
          "M447 421Q508 313 621 304Q535 381 498 445Q518 344 596 332",
          "M528 374C647 476 656 224 759 251Q711 264 687 343C656 448 632 457 568 451Q627 440 627 385",
          "M613 463Q748 422 701 320Q758 186 790 332Q760 288 708 353",
          "M805 236Q679 42 531 237Q707 60 782 220",
          "M748 111Q820 156 806 227Q840 157 847 197M379 291Q415 215 497 192",
        ],
        4.9,
      );
      series(
        0.54,
        2.42,
        [
          "M463 477Q443 603 540 621Q681 680 782 615Q817 597 821 495",
          "M456 496C365 349 369 583 466 546M415 502Q426 447 456 510",
          "M818 524C912 397 921 609 808 579M836 546Q862 483 870 538",
          "M493 448Q538 395 598 444Q549 422 493 448",
          "M703 453Q731 405 805 469Q749 440 703 453",
          oval(546, 521, 70, 60),
          "M457 492L479 505M616 536Q642 511 672 538",
          oval(741, 536, 69, 61),
          "M811 529L835 517",
          oval(569, 539, 9, 9),
          oval(713, 551, 9, 9),
          "M610 581Q641 612 670 584",
        ],
        5.6,
      );
      for (let j = 0; j < 8; j++)
        for (const [x, y] of [
          [569, 539],
          [713, 551],
        ])
          trace(
            2.41 + j * 0.037,
            0.12,
            oval(x, y, 10 - j, 9 - j),
            4,
            1,
            ink,
            1,
          );
      series(0.24, 2.84, [
        "M410 535Q338 562 360 606Q301 649 340 694Q410 564 624 743",
        "M486 608Q613 662 624 743Q663 670 805 591M521 620Q624 757 714 641",
        "M848 569Q899 603 879 642Q913 677 880 697Q838 629 627 743",
        "M398 644Q470 629 529 716L606 779M646 772Q720 714 808 682",
        "M339 688L310 738Q220 757 237 820M272 848Q347 735 468 849Q296 780 319 948Q326 993 402 983",
        "M308 738Q379 678 437 810L409 698M466 683L451 813",
        "M866 682Q903 723 923 781Q983 793 969 857L981 880M783 854Q929 787 951 873",
        "M856 730L781 861Q695 951 626 949L541 902M731 921C780 785 945 890 879 965",
        "M749 866C842 815 926 923 865 968L831 952M419 978Q342 960 424 857Q316 830 327 952",
        "M703 717L694 866L704 858L719 716Q703 684 695 717M565 708L550 860L561 845L584 710Q575 681 559 708",
      ]);
      series(
        0.49,
        2.76,
        [
          "M341 1091L380 958L452 946M531 942Q566 945 585 956Q603 944 650 942M756 945L787 957L831 1092L606 1092Q584 1101 559 1092L341 1091",
          "M353 1080Q525 1048 585 1084L585 955M585 1086Q675 1049 819 1083L790 962M346 1085Q511 1060 585 1090Q669 1054 823 1086",
          "M681 950Q699 861 808 892Q841 900 843 948Q795 945 761 959Q729 949 681 950",
          "M695 954Q694 930 730 908M712 957L746 919M738 956L777 927",
          "M399 950Q379 909 441 870L462 879Q489 838 523 872Q588 875 558 935",
          "M416 948Q454 1010 510 964L463 934Q530 984 535 939L480 903Q537 944 550 941Q543 894 476 861",
          "M496 864L460 788Q474 756 491 793L567 942L577 992L552 972L535 935M475 780L520 854L501 861",
        ],
        4.2,
      );
      series(
        0.04,
        2.35,
        [
          "M13 916Q20 902 42 902L180 928L319 904Q295 972 329 979L175 1014L21 976Q5 953 22 905",
          "M192 933Q159 959 188 1010M313 916L189 939L180 990L311 962",
          "M32 901Q-10 843 67 823L148 804L281 835Q245 875 285 899L170 930L25 900",
          "M35 837L173 862Q136 908 173 928M173 863L277 836M171 919L271 892",
          "M29 982Q1 1024 27 1052L182 1102L350 1051Q320 1029 338 990L299 977M35 984L207 1024L341 987M207 1024Q165 1054 187 1097L329 1041",
          "M0 1070L53 1062M269 1111L552 1093L1038 1097M0 1153Q719 1140 1298 1129",
        ],
        4,
      );
      series(0.35, 2.62, [
        oval(306, 902, 65, 14),
        "M242 903L255 1077Q310 1105 356 1076L371 901M246 930Q310 948 365 927",
        "M292 926L261 828L228 806L234 796L274 818L302 921M257 906L285 912L280 940L254 936ZM304 911L325 905L330 925L311 934Z",
        "M878 1096L850 813Q848 796 866 795L1209 724Q1227 720 1229 741L1250 1019L878 1096M873 1094L725 976L721 962L851 940M737 966L857 943M758 985L860 962",
        "M1054 883Q1025 875 1027 910Q1034 939 1056 943Q1087 941 1087 916Q1064 906 1080 889L1056 882M1055 878L1068 854",
        "M1090 893Q1117 871 1257 891L1250 932L1231 1042Q1193 1075 1113 1041Z",
        "M1098 936Q1160 952 1250 932M1255 892Q1190 924 1092 893",
        "M1168 901Q1160 747 1105 718M1188 904Q1161 799 1188 718M1196 907Q1224 756 1274 785",
        "M1128 708Q1067 654 1043 740Q1057 711 1116 720ZM1177 724Q1163 688 1197 687Q1236 687 1246 722Q1200 705 1177 724",
        "M1186 750C1136 700 1097 777 1205 829C1261 716 1182 736 1186 750L1205 829",
        "M1155 812Q1096 768 1091 851L1127 905Q1223 841 1163 811L1127 905",
        "M1221 823Q1267 775 1263 877L1205 840ZM1249 773Q1308 718 1309 834Q1249 809 1249 773",
      ]);
    } else {
      [42, 110, 619, 643, 717].forEach((y, i) =>
        trace(
          0.09 * i,
          0.52,
          "M363 " + y + "L1653 " + (y + 4),
          2,
          0.38,
          lead,
          5,
        ),
      );
      series(
        0,
        2.6,
        [
          "M26 708Q8 622 95 612L1462 612M1847 611Q1978 600 1951 706L1555 714M1471 714L44 721Q22 721 26 708",
          "M27 647Q831 634 1541 642M1787 647L1957 644",
          "M32 691Q226 671 385 685T807 673L1234 675M1015 709L1651 695M52 659L832 657M223 700L724 689",
        ],
        4,
      );
      const spines = [
        [426, 26, 628],
        [630, 77, 806],
        [806, 22, 1026],
        [1026, 104, 1195],
        [1195, 60, 1380],
        [1380, 31, 1562],
      ];
      spines.forEach(([x, y, end], i) => {
        const w = end - x,
          tilt = (3 - i) * 9;
        trace(
          0.12 * i,
          0.4,
          "M" + x + " " + (y - 12) + "v668",
          2,
          0.48,
          lead,
          6,
        );
        series(
          0.05 + R() * 0.7,
          1.86 + R() * 0.49,
          [
            "M" +
              x +
              " " +
              (y + 49) +
              "q0 -16 19 -16h" +
              (w - 36) +
              "q17 0 17 19L" +
              end +
              " 606q0 21 -18 21h-" +
              (w - 35) +
              "q-17 0 -17 -19Z",
            "M" +
              x +
              " " +
              (y + 48) +
              "l" +
              (tilt + 15) +
              " -35q10 -13 22 -13h" +
              (w - 42) +
              "l" +
              (5 - tilt) +
              " 41",
            "M" +
              (x + 8) +
              " " +
              (y + 93) +
              "h" +
              (w - 15) +
              "M" +
              (x + 5) +
              " 573q86 7 " +
              (w - 10) +
              " 1",
            "M" +
              (x + 6) +
              " " +
              (y + 99) +
              "h" +
              (w - 10) +
              "M" +
              (x + 5) +
              " 584h" +
              (w - 10),
            "M" + (x + w / 2 - 28) + " 602l20 5l9 -12l8 12l23 -4",
          ],
          4.4,
        );
      });
      series(
        0.1,
        2.8,
        [
          "M99 610Q68 514 175 456Q264 408 350 457L405 386L438 471Q488 546 430 576Q469 640 370 621Q301 651 103 615",
          "M311 592Q228 551 130 606C239 649 441 643 310 584",
          "M308 559L240 488Q278 476 342 516M350 462Q328 460 294 494",
          "M318 562Q349 550 377 565M405 546L438 518M388 566L406 562L396 578Z",
          "M311 604Q340 565 383 598Q415 569 441 601M376 596L379 623",
          "M388 576L361 583M407 570L460 547M418 583L454 579",
        ],
        4.6,
      );
      series(
        0.12,
        2.52,
        [
          "M1566 478Q1568 457 1592 445L1794 441L1764 614Q1681 646 1574 611Z",
          "M1665 454Q1662 306 1617 275M1684 468Q1711 322 1747 314M1703 454Q1764 319 1867 380",
          "M1668 291C1606 145 1555 266 1565 330Q1614 285 1668 291M1698 292Q1759 193 1791 349Q1754 307 1698 292",
          "M1650 532Q1661 508 1675 532M1720 530Q1734 509 1746 531M1680 550Q1695 573 1716 548",
          "M1645 367Q1541 437 1546 659L1490 702M1775 376Q1844 434 1801 594L1790 674",
        ],
        4.3,
      );
      for (const [x, y] of [
        [1571, 355],
        [1598, 436],
        [1549, 482],
        [1486, 689],
        [1613, 597],
        [1786, 387],
        [1864, 324],
        [1871, 441],
        [1811, 551],
        [1857, 618],
        [1787, 697],
      ]) {
        trace(
          1 + R() * 1.83,
          0.42,
          "M" + x + " " + y + "c-66 -13 -29 66 8 99c64 -75 23 -110 -8 -99l8 97",
          3.4,
          0.9,
          ink,
        );
      }
      series(
        1.6,
        1.95,
        [
          oval(535, 520, 34, 34),
          "M467 549L598 491",
          "M681 527Q720 582 772 525L751 536L725 491L704 535Z",
          "M838 545L920 476L991 549L864 546",
          "M1054 528Q1102 488 1168 528Q1118 582 1054 528",
          oval(1110, 531, 19, 19),
          "M1280 492L1294 519L1335 520L1304 537L1311 564L1282 548L1246 555L1264 533L1245 516L1272 519Z",
          "M1454 567L1486 525L1466 524L1498 494L1469 498L1445 541L1464 537Z",
        ],
        4.3,
      );
    }
    const page = document.createElement("canvas");
    page.width = W;
    page.height = H;
    const c = page.getContext("2d", { willReadFrequently: true });
    c.drawImage(original, 0, 0);
    const raw = c.getImageData(0, 0, W, H).data;
    const lumin = (x, y) => {
      const k = (Math.floor(y) * W + Math.floor(x)) * 4;
      if (raw[k + 3] < 190) return 255;
      return 0.3 * raw[k] + 0.56 * raw[k + 1] + 0.14 * raw[k + 2];
    };
    const spineScript = document.createElement("canvas");
    if (books) {
      spineScript.width = W;
      spineScript.height = H;
      const sp = spineScript.getContext("2d"),
        letter = sp.createImageData(W, H);
      for (const [x1, x2, y1, y2] of [
        [662, 778, 172, 475],
        [854, 968, 145, 460],
        [1060, 1170, 194, 487],
        [1230, 1345, 131, 480],
        [1410, 1536, 131, 485],
      ]) {
        for (let y = y1; y < y2; y++)
          for (let x = x1; x < x2; x++) {
            const k = (y * W + x) * 4;
            letter.data[k] = 29;
            letter.data[k + 1] = 26;
            letter.data[k + 2] = 41;
            letter.data[k + 3] = clamp((70 - lumin(x, y)) / 40) * 236;
          }
      }
      sp.putImageData(letter, 0, 0);
    }
    const detail = document.createElement("canvas");
    detail.width = W;
    detail.height = H;
    const h = detail.getContext("2d");
    const hatches = [];
    for (let pass = 0; pass < 3; pass++) {
      const dy = [-0.93, 0.53, -0.32][pass];
      for (let v = -W; v < W + H; v += 4 + R() * 5)
        for (let x = 4; x < W - 6; x += 3) {
          let y = v + x * dy,
            g = lumin(x, y);
          if (
            y < 4 ||
            y > H - 6 ||
            g > (books ? [103, 77, 50] : [175, 104, 66])[pass]
          )
            continue;
          const pts = [],
            len = 8 + R() * 53,
            xx = x;
          while (
            x - xx < len &&
            x < W - 5 &&
            lumin(x, v + x * dy) < [197, 127, 91][pass]
          ) {
            pts.push([
              x + R() * 2,
              v + x * dy + R() * 2 + 2 * Math.sin(x * 0.12),
            ]);
            x += 3;
          }
          if (pts.length > 1)
            hatches.push({
              pts,
              time:
                1.48 +
                pass * 0.54 +
                0.64 * R() +
                y * 0.00072 +
                0.24 * Math.sin(xx * 0.019),
              width: 1 + R() * 2.4,
              alpha: (0.13 + 0.65 * R()) * (1 - g / 255),
              color: pass ? ink : indigo,
            });
        }
    }
    for (let k = 0; k < (books ? 26000 : 12500); k++) {
      let x = 4 + R() * (W - 10),
        y = 5 + R() * (H - 19),
        g = lumin(x, y);
      if (g > 175 || (books && g > 105 && R() < 0.65)) continue;
      let pts = [],
        a = R() * Math.PI * 2;
      for (let i = 0; i < 19; i++) {
        pts.push([x + R(), y + R()]);
        const score = (t) => lumin(x + 3 * Math.cos(t), y + 3 * Math.sin(t));
        let best = a,
          val = score(a);
        for (let off of [-0.7, 0.7, -0.34, 0.34])
          if (score(a + off) + 5 < val) {
            best = a + off;
            val = score(best);
          }
        if (val > g + 32) break;
        a = best;
        x += 3 * Math.cos(a);
        y += 3 * Math.sin(a);
      }
      if (pts.length > 2)
        hatches.push({
          pts,
          time: 2.12 + R() * 1.67 + 0.31 * Math.sin(x * 0.022),
          width: 0.8 + R() * 2,
          alpha: 0.18 + 0.57 * R(),
          color: ink,
        });
    }
    hatches.sort((a, b) => a.time - b.time);
    const pigment = brushwork(W, H, R);
    let index = 0,
      prev = -1;
    return (t) => {
      if (t < prev) {
        h.clearRect(0, 0, W, H);
        index = 0;
      }
      prev = t;
      ctx.clearRect(0, 0, W, H);
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      for (const s of strokes) {
        if (t <= s.start) continue;
        const a = s.pts,
          n = Math.min(
            a.length,
            Math.ceil(((t - s.start) / s.duration) * a.length),
          );
        ctx.strokeStyle = s.col;
        for (let j = 1; j < n; j++) {
          ctx.globalAlpha = a[j][3];
          ctx.lineWidth = a[j][2];
          ctx.beginPath();
          ctx.moveTo(a[j - 1][0], a[j - 1][1]);
          ctx.lineTo(a[j][0], a[j][1]);
          ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;
      while (index < hatches.length && hatches[index].time < t) {
        const z = hatches[index++];
        h.globalAlpha = z.alpha;
        h.strokeStyle = z.color;
        h.lineWidth = z.width;
        h.beginPath();
        for (let p of z.pts) h.lineTo(...p);
        h.stroke();
      }
      ctx.drawImage(detail, 0, 0);
      if (books && t > 1.21) {
        const extent = 128 + 370 * clamp((t - 1.21) / 2.74);
        ctx.drawImage(spineScript, 0, 0, W, extent, 0, 0, W, extent);
      }
      pigment(ctx, original, t - 3.98);
    };
  }

  return { studio, draw };
}
