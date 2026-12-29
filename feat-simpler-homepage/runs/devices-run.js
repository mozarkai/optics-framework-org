window.DEVICES_RUN = {
 "optics": "1.11.7",
 "commit": "3723a7ca57082fe7888e2c209ea8c85e28546860",
 "playwright": "1.65.3",
 "platform": "macOS arm64",
 "suites": {
  "birch-devices": {
   "config.yaml": "elements_sources:\n  - playwright_find_element: {enabled: true}\n  - playwright_page_source: {enabled: true}\n  - playwright_screenshot: {enabled: true}\ndevices:\n  ava:\n    driver_sources:\n      - playwright:\n          enabled: true\n          capabilities: {browser: chromium, headless: true, device: \"Pixel 7\"}\n    values:\n      email: ava@birch.shop\n  ben:\n    driver_sources:\n      - playwright:\n          enabled: true\n          capabilities: {browser: chromium, headless: true, device: \"iPhone 15\"}\n    values:\n      email: ben@birch.shop\n",
   "test_cases/test_cases.csv": "test_case,test_step,device\nAva shares a shoe with Ben,Open Birch,ava\nAva shares a shoe with Ben,Open Birch,ben\nAva shares a shoe with Ben,Sign In,ava\nAva shares a shoe with Ben,Sign In,ben\nAva shares a shoe with Ben,Pick A Shoe,ava\nAva shares a shoe with Ben,Find The Same Shoe,ben\n",
   "modules/modules.csv": "module_name,module_step,param_1,param_2\nOpen Birch,Launch App,https://optics-framework.org/birch/\nSign In,Enter Text,${email_field},${email}\nSign In,Enter Text,${password_field},birch-demo\nSign In,Press Element,Sign in\nSign In,Assert Presence,Picked for you\nPick A Shoe,Press Element,Trail Runner 2\nPick A Shoe,Get Text,${product_name},store_as=shoe\nFind The Same Shoe,Enter Text,${search_field},${shoe}\nFind The Same Shoe,Press Element,${shoe}\nFind The Same Shoe,Press Element,Add to cart\nFind The Same Shoe,Assert Presence,Added to cart\n",
   "test_data/elements.csv": "Element_Name,Element_ID\nemail_field,//input[@id='email']\npassword_field,//input[@id='password']\nsearch_field,css=#search\nproduct_name,css=.pinfo h1\n"
  },
  "birch-shoppers": {
   "config.yaml": "elements_sources:\n  - playwright_find_element: {enabled: true}\n  - playwright_page_source: {enabled: true}\n  - playwright_screenshot: {enabled: true}\ndevices:\n  ava:\n    driver_sources:\n      - playwright:\n          enabled: true\n          capabilities: {browser: chromium, headless: true, device: \"Pixel 7\"}\n    values:\n      email: ava@birch.shop\n      release: \"2.1\"\n  ben:\n    driver_sources:\n      - playwright:\n          enabled: true\n          capabilities: {browser: chromium, headless: true, device: \"iPhone 15\"}\n    values:\n      email: ben@birch.shop\n      release: \"2.2\"\n",
   "test_cases/test_cases.csv": "test_case,test_step\nSetup,Open Birch\nSetup,Sign In\nShopper can add trail runners,Find A Shoe\nShopper can add trail runners,Add To Cart\nShoppers see one price,Find A Shoe\nShoppers see one price,Read The Price\nShoppers see one price,Agree On The Price\nShopper can check out,Find A Shoe\nShopper can check out,Add To Cart\nShopper can check out,Check Out\n",
   "modules/modules.csv": "module_name,module_step,param_1,param_2\nOpen Birch,Launch App,https://optics-framework.org/birch/?release=${release}\nSign In,Enter Text,${email_field},${email}\nSign In,Enter Text,${password_field},birch-demo\nSign In,Press Element,Sign in\nSign In,Assert Presence,Picked for you\nFind A Shoe,Enter Text,${search_field},trail\nFind A Shoe,Press Element,Trail Runner 2\nAdd To Cart,Press Element,10\nAdd To Cart,Press Element,Add to cart\nAdd To Cart,Assert Presence,Added to cart\nCheck Out,Press Element,Cart\nCheck Out,Press Element,Check out\nCheck Out,Assert Presence,Order placed,5\nRead The Price,Get Text,${price},store_as=price\nAgree On The Price,Check Across Devices,${price},same\n",
   "test_data/elements.csv": "Element_Name,Element_ID\nemail_field,//input[@id='email']\npassword_field,//input[@id='password']\nsearch_field,css=#search\nproduct_name,css=.pinfo h1\nprice,css=.pinfo .meta\n"
  }
 },
 "runs": [
  {
   "id": "turns",
   "project": "birch-devices",
   "command": "optics execute birch-devices",
   "exit": 0,
   "date": "2026-12-09",
   "devices": {
    "ava": {
     "label": "Pixel 7",
     "values": {
      "email": "ava@birch.shop"
     },
     "size": [
      412,
      840
     ]
    },
    "ben": {
     "label": "iPhone 15",
     "values": {
      "email": "ben@birch.shop"
     },
     "size": [
      501,
      840
     ]
    }
   },
   "steps": [
    {
     "n": 0,
     "device": "ava",
     "case": "Ava shares a shoe with Ben",
     "module": "Open Birch",
     "keyword": "Launch App",
     "args": [
      "https://optics-framework.org/birch/"
     ],
     "status": "PASS",
     "message": null,
     "at": 0.0,
     "elapsed": 2.121,
     "stored": {}
    },
    {
     "n": 1,
     "device": "ben",
     "case": "Ava shares a shoe with Ben",
     "module": "Open Birch",
     "keyword": "Launch App",
     "args": [
      "https://optics-framework.org/birch/"
     ],
     "status": "PASS",
     "message": null,
     "at": 2.122,
     "elapsed": 0.762,
     "stored": {}
    },
    {
     "n": 2,
     "device": "ava",
     "case": "Ava shares a shoe with Ben",
     "module": "Sign In",
     "keyword": "Enter Text",
     "args": [
      "${email_field}",
      "${email}"
     ],
     "status": "PASS",
     "message": null,
     "at": 2.884,
     "elapsed": 2.977,
     "stored": {},
     "pre": "runs/devices/turns/02-pre.webp?v=4e2132dd7f",
     "found": "runs/devices/turns/02-found.webp?v=9496dfa106",
     "box": [
      31,
      244,
      382,
      273
     ]
    },
    {
     "n": 3,
     "device": "ava",
     "case": "Ava shares a shoe with Ben",
     "module": "Sign In",
     "keyword": "Enter Text",
     "args": [
      "${password_field}",
      "birch-demo"
     ],
     "status": "PASS",
     "message": null,
     "at": 5.862,
     "elapsed": 0.074,
     "stored": {},
     "pre": "runs/devices/turns/03-pre.webp?v=5070e99b11",
     "found": "runs/devices/turns/03-found.webp?v=9dccf6852a",
     "box": [
      31,
      316,
      382,
      345
     ]
    },
    {
     "n": 4,
     "device": "ava",
     "case": "Ava shares a shoe with Ben",
     "module": "Sign In",
     "keyword": "Press Element",
     "args": [
      "Sign in"
     ],
     "status": "PASS",
     "message": null,
     "at": 5.937,
     "elapsed": 0.13,
     "stored": {},
     "pre": "runs/devices/turns/04-pre.webp?v=34ec435c76",
     "found": "runs/devices/turns/04-found.webp?v=597328a199",
     "box": [
      16,
      369,
      397,
      429
     ]
    },
    {
     "n": 5,
     "device": "ava",
     "case": "Ava shares a shoe with Ben",
     "module": "Sign In",
     "keyword": "Assert Presence",
     "args": [
      "Picked for you"
     ],
     "status": "PASS",
     "message": null,
     "at": 6.067,
     "elapsed": 0.041,
     "stored": {},
     "found": "runs/devices/turns/05-found.webp?v=712a4133c3",
     "box": [
      16,
      269,
      397,
      302
     ]
    },
    {
     "n": 6,
     "device": "ben",
     "case": "Ava shares a shoe with Ben",
     "module": "Sign In",
     "keyword": "Enter Text",
     "args": [
      "${email_field}",
      "${email}"
     ],
     "status": "PASS",
     "message": null,
     "at": 6.109,
     "elapsed": 0.057,
     "stored": {},
     "pre": "runs/devices/turns/06-pre.webp?v=b0c2c70e5f",
     "found": "runs/devices/turns/06-found.webp?v=3bd9fe1af2",
     "box": [
      40,
      311,
      463,
      348
     ]
    },
    {
     "n": 7,
     "device": "ben",
     "case": "Ava shares a shoe with Ben",
     "module": "Sign In",
     "keyword": "Enter Text",
     "args": [
      "${password_field}",
      "birch-demo"
     ],
     "status": "PASS",
     "message": null,
     "at": 6.166,
     "elapsed": 0.049,
     "stored": {},
     "pre": "runs/devices/turns/07-pre.webp?v=009bcbe7b5",
     "found": "runs/devices/turns/07-found.webp?v=a2c72778df",
     "box": [
      40,
      403,
      463,
      440
     ]
    },
    {
     "n": 8,
     "device": "ben",
     "case": "Ava shares a shoe with Ben",
     "module": "Sign In",
     "keyword": "Press Element",
     "args": [
      "Sign in"
     ],
     "status": "PASS",
     "message": null,
     "at": 6.216,
     "elapsed": 0.134,
     "stored": {},
     "pre": "runs/devices/turns/08-pre.webp?v=e9a7fb40aa",
     "found": "runs/devices/turns/08-found.webp?v=5c7717da5d",
     "box": [
      20,
      470,
      482,
      546
     ]
    },
    {
     "n": 9,
     "device": "ben",
     "case": "Ava shares a shoe with Ben",
     "module": "Sign In",
     "keyword": "Assert Presence",
     "args": [
      "Picked for you"
     ],
     "status": "PASS",
     "message": null,
     "at": 6.35,
     "elapsed": 0.039,
     "stored": {},
     "found": "runs/devices/turns/09-found.webp?v=474b9e8de6",
     "box": [
      20,
      337,
      482,
      379
     ]
    },
    {
     "n": 10,
     "device": "ava",
     "case": "Ava shares a shoe with Ben",
     "module": "Pick A Shoe",
     "keyword": "Press Element",
     "args": [
      "Trail Runner 2"
     ],
     "status": "PASS",
     "message": null,
     "at": 6.389,
     "elapsed": 0.139,
     "stored": {},
     "pre": "runs/devices/turns/10-pre.webp?v=766ece755d",
     "found": "runs/devices/turns/10-found.webp?v=a350aacd80",
     "box": [
      16,
      494,
      203,
      519
     ]
    },
    {
     "n": 11,
     "device": "ava",
     "case": "Ava shares a shoe with Ben",
     "module": "Pick A Shoe",
     "keyword": "Get Text",
     "args": [
      "${product_name}",
      "store_as=shoe"
     ],
     "status": "PASS",
     "message": null,
     "at": 6.529,
     "elapsed": 0.037,
     "stored": {
      "shoe": "Trail Runner 2"
     },
     "pre": "runs/devices/turns/11-pre.webp?v=5850845824",
     "found": "runs/devices/turns/11-found.webp?v=5c2fe98af6",
     "box": [
      16,
      320,
      397,
      362
     ]
    },
    {
     "n": 12,
     "device": "ben",
     "case": "Ava shares a shoe with Ben",
     "module": "Find The Same Shoe",
     "keyword": "Enter Text",
     "args": [
      "${search_field}",
      "${shoe}"
     ],
     "status": "PASS",
     "message": null,
     "at": 6.567,
     "elapsed": 0.035,
     "stored": {},
     "pre": "runs/devices/turns/12-pre.webp?v=1295f2daf5",
     "found": "runs/devices/turns/12-found.webp?v=6333a93276",
     "box": [
      73,
      99,
      464,
      164
     ]
    },
    {
     "n": 13,
     "device": "ben",
     "case": "Ava shares a shoe with Ben",
     "module": "Find The Same Shoe",
     "keyword": "Press Element",
     "args": [
      "${shoe}"
     ],
     "status": "PASS",
     "message": null,
     "at": 6.602,
     "elapsed": 0.127,
     "stored": {},
     "pre": "runs/devices/turns/13-pre.webp?v=2e9cdab9bd",
     "found": "runs/devices/turns/13-found.webp?v=fcceb6aec8",
     "box": [
      20,
      622,
      246,
      654
     ]
    },
    {
     "n": 14,
     "device": "ben",
     "case": "Ava shares a shoe with Ben",
     "module": "Find The Same Shoe",
     "keyword": "Press Element",
     "args": [
      "Add to cart"
     ],
     "status": "PASS",
     "message": null,
     "at": 6.729,
     "elapsed": 0.133,
     "stored": {},
     "pre": "runs/devices/turns/14-pre.webp?v=d49c8785a8",
     "found": "runs/devices/turns/14-found.webp?v=b5d4984911",
     "box": [
      20,
      733,
      482,
      808
     ]
    },
    {
     "n": 15,
     "device": "ben",
     "case": "Ava shares a shoe with Ben",
     "module": "Find The Same Shoe",
     "keyword": "Assert Presence",
     "args": [
      "Added to cart"
     ],
     "status": "PASS",
     "message": null,
     "at": 6.862,
     "elapsed": 0.037,
     "stored": {},
     "found": "runs/devices/turns/15-found.webp?v=f6e3be6aca",
     "box": [
      89,
      678,
      222,
      711
     ]
    }
   ],
   "lines": [
    {
     "text": "23:24:34 RUNNING  test case \"Ava shares a shoe with Ben\"",
     "step": 0
    },
    {
     "text": "23:24:34 RUNNING    module \"Open Birch\" on ava",
     "step": 0
    },
    {
     "text": "23:24:34 RUNNING      keyword \"Launch App\" on ava",
     "step": 0
    },
    {
     "text": "23:24:36 PASS         keyword \"Launch App\" on ava (2.1s)",
     "step": 0
    },
    {
     "text": "23:24:36 PASS       module \"Open Birch\" on ava (2.1s)",
     "step": 1
    },
    {
     "text": "23:24:36 RUNNING    module \"Open Birch\" on ben",
     "step": 1
    },
    {
     "text": "23:24:36 RUNNING      keyword \"Launch App\" on ben",
     "step": 1
    },
    {
     "text": "23:24:36 PASS         keyword \"Launch App\" on ben (0.8s)",
     "step": 1
    },
    {
     "text": "23:24:36 PASS       module \"Open Birch\" on ben (0.8s)",
     "step": 2
    },
    {
     "text": "23:24:36 RUNNING    module \"Sign In\" on ava",
     "step": 2
    },
    {
     "text": "23:24:36 RUNNING      keyword \"Enter Text\" on ava",
     "step": 2
    },
    {
     "text": "23:24:39 PASS         keyword \"Enter Text\" on ava (3.0s)",
     "step": 2
    },
    {
     "text": "23:24:39 RUNNING      keyword \"Enter Text\" on ava",
     "step": 3
    },
    {
     "text": "23:24:40 PASS         keyword \"Enter Text\" on ava (0.1s)",
     "step": 3
    },
    {
     "text": "23:24:40 RUNNING      keyword \"Press Element\" on ava",
     "step": 4
    },
    {
     "text": "23:24:40 PASS         keyword \"Press Element\" on ava (0.1s)",
     "step": 4
    },
    {
     "text": "23:24:40 RUNNING      keyword \"Assert Presence\" on ava",
     "step": 5
    },
    {
     "text": "23:24:40 PASS         keyword \"Assert Presence\" on ava (0.0s)",
     "step": 5
    },
    {
     "text": "23:24:40 PASS       module \"Sign In\" on ava (3.2s)",
     "step": 6
    },
    {
     "text": "23:24:40 RUNNING    module \"Sign In\" on ben",
     "step": 6
    },
    {
     "text": "23:24:40 RUNNING      keyword \"Enter Text\" on ben",
     "step": 6
    },
    {
     "text": "23:24:40 PASS         keyword \"Enter Text\" on ben (0.1s)",
     "step": 6
    },
    {
     "text": "23:24:40 RUNNING      keyword \"Enter Text\" on ben",
     "step": 7
    },
    {
     "text": "23:24:40 PASS         keyword \"Enter Text\" on ben (0.0s)",
     "step": 7
    },
    {
     "text": "23:24:40 RUNNING      keyword \"Press Element\" on ben",
     "step": 8
    },
    {
     "text": "23:24:40 PASS         keyword \"Press Element\" on ben (0.1s)",
     "step": 8
    },
    {
     "text": "23:24:40 RUNNING      keyword \"Assert Presence\" on ben",
     "step": 9
    },
    {
     "text": "23:24:40 PASS         keyword \"Assert Presence\" on ben (0.0s)",
     "step": 9
    },
    {
     "text": "23:24:40 PASS       module \"Sign In\" on ben (0.3s)",
     "step": 10
    },
    {
     "text": "23:24:40 RUNNING    module \"Pick A Shoe\" on ava",
     "step": 10
    },
    {
     "text": "23:24:40 RUNNING      keyword \"Press Element\" on ava",
     "step": 10
    },
    {
     "text": "23:24:40 PASS         keyword \"Press Element\" on ava (0.1s)",
     "step": 10
    },
    {
     "text": "23:24:40 RUNNING      keyword \"Get Text\" on ava",
     "step": 11
    },
    {
     "text": "23:24:40 PASS         keyword \"Get Text\" on ava (0.0s)",
     "step": 11
    },
    {
     "text": "23:24:40 PASS       module \"Pick A Shoe\" on ava (0.2s)",
     "step": 12
    },
    {
     "text": "23:24:40 RUNNING    module \"Find The Same Shoe\" on ben",
     "step": 12
    },
    {
     "text": "23:24:40 RUNNING      keyword \"Enter Text\" on ben",
     "step": 12
    },
    {
     "text": "23:24:40 PASS         keyword \"Enter Text\" on ben (0.0s)",
     "step": 12
    },
    {
     "text": "23:24:40 RUNNING      keyword \"Press Element\" on ben",
     "step": 13
    },
    {
     "text": "23:24:40 PASS         keyword \"Press Element\" on ben (0.1s)",
     "step": 13
    },
    {
     "text": "23:24:40 RUNNING      keyword \"Press Element\" on ben",
     "step": 14
    },
    {
     "text": "23:24:40 PASS         keyword \"Press Element\" on ben (0.1s)",
     "step": 14
    },
    {
     "text": "23:24:40 RUNNING      keyword \"Assert Presence\" on ben",
     "step": 15
    },
    {
     "text": "23:24:40 PASS         keyword \"Assert Presence\" on ben (0.0s)",
     "step": 15
    },
    {
     "text": "23:24:40 PASS       module \"Find The Same Shoe\" on ben (0.3s)",
     "step": 16
    },
    {
     "text": "23:24:40 PASS     test case \"Ava shares a shoe with Ben\" (6.9s)",
     "step": 16
    }
   ],
   "files": [
    "junit_output.xml",
    "logs.json",
    "terminal.txt"
   ],
   "end": {
    "ava": "runs/devices/turns/end-ava.webp?v=5850845824",
    "ben": "runs/devices/turns/end-ben.webp?v=a17c5cee45"
   },
   "failure": {}
  },
  {
   "id": "pool",
   "project": "birch-shoppers",
   "command": "optics execute birch-shoppers --on ava ben",
   "exit": 1,
   "date": "2026-12-09",
   "devices": {
    "ava": {
     "label": "Pixel 7",
     "values": {
      "email": "ava@birch.shop",
      "release": "2.1"
     },
     "size": [
      412,
      840
     ]
    },
    "ben": {
     "label": "iPhone 15",
     "values": {
      "email": "ben@birch.shop",
      "release": "2.2"
     },
     "size": [
      501,
      840
     ]
    }
   },
   "steps": [
    {
     "n": 0,
     "device": "ben",
     "case": "Setup (Shopper can add trail runners)",
     "module": "Open Birch",
     "keyword": "Launch App",
     "args": [
      "https://optics-framework.org/birch/?release=${release}"
     ],
     "status": "PASS",
     "message": null,
     "at": 0.0,
     "elapsed": 0.572,
     "stored": {}
    },
    {
     "n": 1,
     "device": "ben",
     "case": "Setup (Shopper can add trail runners)",
     "module": "Sign In",
     "keyword": "Enter Text",
     "args": [
      "${email_field}",
      "${email}"
     ],
     "status": "PASS",
     "message": null,
     "at": 0.574,
     "elapsed": 0.289,
     "stored": {},
     "pre": "runs/devices/pool/01-pre.webp?v=b0c2c70e5f",
     "found": "runs/devices/pool/01-found.webp?v=3bd9fe1af2",
     "box": [
      40,
      311,
      463,
      348
     ]
    },
    {
     "n": 2,
     "device": "ben",
     "case": "Setup (Shopper can add trail runners)",
     "module": "Sign In",
     "keyword": "Enter Text",
     "args": [
      "${password_field}",
      "birch-demo"
     ],
     "status": "PASS",
     "message": null,
     "at": 0.863,
     "elapsed": 0.064,
     "stored": {},
     "pre": "runs/devices/pool/02-pre.webp?v=009bcbe7b5",
     "found": "runs/devices/pool/02-found.webp?v=a2c72778df",
     "box": [
      40,
      403,
      463,
      440
     ]
    },
    {
     "n": 3,
     "device": "ben",
     "case": "Setup (Shopper can add trail runners)",
     "module": "Sign In",
     "keyword": "Press Element",
     "args": [
      "Sign in"
     ],
     "status": "PASS",
     "message": null,
     "at": 0.927,
     "elapsed": 0.112,
     "stored": {},
     "pre": "runs/devices/pool/03-pre.webp?v=e9a7fb40aa",
     "found": "runs/devices/pool/03-found.webp?v=5c7717da5d",
     "box": [
      20,
      470,
      482,
      546
     ]
    },
    {
     "n": 4,
     "device": "ben",
     "case": "Setup (Shopper can add trail runners)",
     "module": "Sign In",
     "keyword": "Assert Presence",
     "args": [
      "Picked for you"
     ],
     "status": "PASS",
     "message": null,
     "at": 1.039,
     "elapsed": 0.038,
     "stored": {},
     "found": "runs/devices/pool/04-found.webp?v=474b9e8de6",
     "box": [
      20,
      337,
      482,
      379
     ]
    },
    {
     "n": 5,
     "device": "ben",
     "case": "Shopper can add trail runners",
     "module": "Find A Shoe",
     "keyword": "Enter Text",
     "args": [
      "${search_field}",
      "trail"
     ],
     "status": "PASS",
     "message": null,
     "at": 1.078,
     "elapsed": 0.027,
     "stored": {},
     "pre": "runs/devices/pool/05-pre.webp?v=1295f2daf5",
     "found": "runs/devices/pool/05-found.webp?v=6333a93276",
     "box": [
      73,
      99,
      464,
      164
     ]
    },
    {
     "n": 6,
     "device": "ben",
     "case": "Shopper can add trail runners",
     "module": "Find A Shoe",
     "keyword": "Press Element",
     "args": [
      "Trail Runner 2"
     ],
     "status": "PASS",
     "message": null,
     "at": 1.105,
     "elapsed": 0.13,
     "stored": {},
     "pre": "runs/devices/pool/06-pre.webp?v=1bd93c6279",
     "found": "runs/devices/pool/06-found.webp?v=1017ee33d5",
     "box": [
      20,
      622,
      246,
      654
     ]
    },
    {
     "n": 7,
     "device": "ben",
     "case": "Shopper can add trail runners",
     "module": "Add To Cart",
     "keyword": "Press Element",
     "args": [
      "10"
     ],
     "status": "PASS",
     "message": null,
     "at": 1.236,
     "elapsed": 0.13,
     "stored": {},
     "pre": "runs/devices/pool/07-pre.webp?v=d49c8785a8",
     "found": "runs/devices/pool/07-found.webp?v=7ebe29811c",
     "box": [
      161,
      510,
      228,
      557
     ]
    },
    {
     "n": 8,
     "device": "ben",
     "case": "Shopper can add trail runners",
     "module": "Add To Cart",
     "keyword": "Press Element",
     "args": [
      "Add to cart"
     ],
     "status": "PASS",
     "message": null,
     "at": 1.366,
     "elapsed": 0.136,
     "stored": {},
     "pre": "runs/devices/pool/08-pre.webp?v=94f01f023f",
     "found": "runs/devices/pool/08-found.webp?v=417bc1023c",
     "box": [
      20,
      733,
      482,
      808
     ]
    },
    {
     "n": 9,
     "device": "ben",
     "case": "Shopper can add trail runners",
     "module": "Add To Cart",
     "keyword": "Assert Presence",
     "args": [
      "Added to cart"
     ],
     "status": "PASS",
     "message": null,
     "at": 1.502,
     "elapsed": 0.044,
     "stored": {},
     "found": "runs/devices/pool/09-found.webp?v=f19c9129e0",
     "box": [
      89,
      678,
      222,
      711
     ]
    },
    {
     "n": 10,
     "device": "ben",
     "case": "Setup (Shoppers see one price)",
     "module": "Open Birch",
     "keyword": "Launch App",
     "args": [
      "https://optics-framework.org/birch/?release=${release}"
     ],
     "status": "PASS",
     "message": null,
     "at": 1.55,
     "elapsed": 0.012,
     "stored": {}
    },
    {
     "n": 11,
     "device": "ben",
     "case": "Setup (Shoppers see one price)",
     "module": "Sign In",
     "keyword": "Enter Text",
     "args": [
      "${email_field}",
      "${email}"
     ],
     "status": "PASS",
     "message": null,
     "at": 1.563,
     "elapsed": 0.053,
     "stored": {},
     "pre": "runs/devices/pool/11-pre.webp?v=b0c2c70e5f",
     "found": "runs/devices/pool/11-found.webp?v=3bd9fe1af2",
     "box": [
      40,
      311,
      463,
      348
     ]
    },
    {
     "n": 12,
     "device": "ben",
     "case": "Setup (Shoppers see one price)",
     "module": "Sign In",
     "keyword": "Enter Text",
     "args": [
      "${password_field}",
      "birch-demo"
     ],
     "status": "PASS",
     "message": null,
     "at": 1.616,
     "elapsed": 0.032,
     "stored": {},
     "pre": "runs/devices/pool/12-pre.webp?v=009bcbe7b5",
     "found": "runs/devices/pool/12-found.webp?v=a2c72778df",
     "box": [
      40,
      403,
      463,
      440
     ]
    },
    {
     "n": 13,
     "device": "ben",
     "case": "Setup (Shoppers see one price)",
     "module": "Sign In",
     "keyword": "Press Element",
     "args": [
      "Sign in"
     ],
     "status": "PASS",
     "message": null,
     "at": 1.649,
     "elapsed": 0.12,
     "stored": {},
     "pre": "runs/devices/pool/13-pre.webp?v=e9a7fb40aa",
     "found": "runs/devices/pool/13-found.webp?v=5c7717da5d",
     "box": [
      20,
      470,
      482,
      546
     ]
    },
    {
     "n": 14,
     "device": "ben",
     "case": "Setup (Shoppers see one price)",
     "module": "Sign In",
     "keyword": "Assert Presence",
     "args": [
      "Picked for you"
     ],
     "status": "PASS",
     "message": null,
     "at": 1.77,
     "elapsed": 0.034,
     "stored": {},
     "found": "runs/devices/pool/14-found.webp?v=474b9e8de6",
     "box": [
      20,
      337,
      482,
      379
     ]
    },
    {
     "n": 15,
     "device": "ben",
     "case": "Shoppers see one price",
     "module": "Find A Shoe",
     "keyword": "Enter Text",
     "args": [
      "${search_field}",
      "trail"
     ],
     "status": "PASS",
     "message": null,
     "at": 1.805,
     "elapsed": 0.035,
     "stored": {},
     "pre": "runs/devices/pool/15-pre.webp?v=1295f2daf5",
     "found": "runs/devices/pool/15-found.webp?v=6333a93276",
     "box": [
      73,
      99,
      464,
      164
     ]
    },
    {
     "n": 16,
     "device": "ben",
     "case": "Shoppers see one price",
     "module": "Find A Shoe",
     "keyword": "Press Element",
     "args": [
      "Trail Runner 2"
     ],
     "status": "PASS",
     "message": null,
     "at": 1.84,
     "elapsed": 0.129,
     "stored": {},
     "pre": "runs/devices/pool/16-pre.webp?v=1bd93c6279",
     "found": "runs/devices/pool/16-found.webp?v=1017ee33d5",
     "box": [
      20,
      622,
      246,
      654
     ]
    },
    {
     "n": 17,
     "device": "ben",
     "case": "Shoppers see one price",
     "module": "Read The Price",
     "keyword": "Get Text",
     "args": [
      "${price}",
      "store_as=price"
     ],
     "status": "PASS",
     "message": null,
     "at": 1.969,
     "elapsed": 0.034,
     "stored": {
      "price": "$128 · Ships in 2 days"
     },
     "pre": "runs/devices/pool/17-pre.webp?v=d49c8785a8",
     "found": "runs/devices/pool/17-found.webp?v=1653c300e3",
     "box": [
      20,
      460,
      482,
      493
     ]
    },
    {
     "n": 18,
     "device": "ava",
     "case": "Setup (Shopper can add trail runners)",
     "module": "Open Birch",
     "keyword": "Launch App",
     "args": [
      "https://optics-framework.org/birch/?release=${release}"
     ],
     "status": "PASS",
     "message": null,
     "at": 0.001,
     "elapsed": 3.692,
     "stored": {}
    },
    {
     "n": 19,
     "device": "ava",
     "case": "Setup (Shopper can add trail runners)",
     "module": "Sign In",
     "keyword": "Enter Text",
     "args": [
      "${email_field}",
      "${email}"
     ],
     "status": "PASS",
     "message": null,
     "at": 3.694,
     "elapsed": 1.458,
     "stored": {},
     "pre": "runs/devices/pool/19-pre.webp?v=4e2132dd7f",
     "found": "runs/devices/pool/19-found.webp?v=9496dfa106",
     "box": [
      31,
      244,
      382,
      273
     ]
    },
    {
     "n": 20,
     "device": "ava",
     "case": "Setup (Shopper can add trail runners)",
     "module": "Sign In",
     "keyword": "Enter Text",
     "args": [
      "${password_field}",
      "birch-demo"
     ],
     "status": "PASS",
     "message": null,
     "at": 5.152,
     "elapsed": 0.063,
     "stored": {},
     "pre": "runs/devices/pool/20-pre.webp?v=5070e99b11",
     "found": "runs/devices/pool/20-found.webp?v=9dccf6852a",
     "box": [
      31,
      316,
      382,
      345
     ]
    },
    {
     "n": 21,
     "device": "ava",
     "case": "Setup (Shopper can add trail runners)",
     "module": "Sign In",
     "keyword": "Press Element",
     "args": [
      "Sign in"
     ],
     "status": "PASS",
     "message": null,
     "at": 5.215,
     "elapsed": 0.131,
     "stored": {},
     "pre": "runs/devices/pool/21-pre.webp?v=34ec435c76",
     "found": "runs/devices/pool/21-found.webp?v=597328a199",
     "box": [
      16,
      369,
      397,
      429
     ]
    },
    {
     "n": 22,
     "device": "ava",
     "case": "Setup (Shopper can add trail runners)",
     "module": "Sign In",
     "keyword": "Assert Presence",
     "args": [
      "Picked for you"
     ],
     "status": "PASS",
     "message": null,
     "at": 5.347,
     "elapsed": 0.04,
     "stored": {},
     "found": "runs/devices/pool/22-found.webp?v=712a4133c3",
     "box": [
      16,
      269,
      397,
      302
     ]
    },
    {
     "n": 23,
     "device": "ava",
     "case": "Shopper can add trail runners",
     "module": "Find A Shoe",
     "keyword": "Enter Text",
     "args": [
      "${search_field}",
      "trail"
     ],
     "status": "PASS",
     "message": null,
     "at": 5.388,
     "elapsed": 0.044,
     "stored": {},
     "pre": "runs/devices/pool/23-pre.webp?v=766ece755d",
     "found": "runs/devices/pool/23-found.webp?v=517fc6f762",
     "box": [
      57,
      78,
      383,
      129
     ]
    },
    {
     "n": 24,
     "device": "ava",
     "case": "Shopper can add trail runners",
     "module": "Find A Shoe",
     "keyword": "Press Element",
     "args": [
      "Trail Runner 2"
     ],
     "status": "PASS",
     "message": null,
     "at": 5.432,
     "elapsed": 0.124,
     "stored": {},
     "pre": "runs/devices/pool/24-pre.webp?v=93400db459",
     "found": "runs/devices/pool/24-found.webp?v=13994cdb54",
     "box": [
      16,
      494,
      203,
      519
     ]
    },
    {
     "n": 25,
     "device": "ava",
     "case": "Shopper can add trail runners",
     "module": "Add To Cart",
     "keyword": "Press Element",
     "args": [
      "10"
     ],
     "status": "PASS",
     "message": null,
     "at": 5.557,
     "elapsed": 0.132,
     "stored": {},
     "pre": "runs/devices/pool/25-pre.webp?v=5850845824",
     "found": "runs/devices/pool/25-found.webp?v=f43aca160e",
     "box": [
      126,
      400,
      179,
      438
     ]
    },
    {
     "n": 26,
     "device": "ava",
     "case": "Shopper can add trail runners",
     "module": "Add To Cart",
     "keyword": "Press Element",
     "args": [
      "Add to cart"
     ],
     "status": "PASS",
     "message": null,
     "at": 5.689,
     "elapsed": 0.134,
     "stored": {},
     "pre": "runs/devices/pool/26-pre.webp?v=7336bc74e5",
     "found": "runs/devices/pool/26-found.webp?v=3c27b3fd9b",
     "box": [
      16,
      756,
      397,
      815
     ]
    },
    {
     "n": 27,
     "device": "ava",
     "case": "Shopper can add trail runners",
     "module": "Add To Cart",
     "keyword": "Assert Presence",
     "args": [
      "Added to cart"
     ],
     "status": "PASS",
     "message": null,
     "at": 5.824,
     "elapsed": 0.042,
     "stored": {},
     "found": "runs/devices/pool/27-found.webp?v=6c26979d21",
     "box": [
      70,
      713,
      174,
      739
     ]
    },
    {
     "n": 28,
     "device": "ava",
     "case": "Setup (Shoppers see one price)",
     "module": "Open Birch",
     "keyword": "Launch App",
     "args": [
      "https://optics-framework.org/birch/?release=${release}"
     ],
     "status": "PASS",
     "message": null,
     "at": 5.869,
     "elapsed": 0.012,
     "stored": {}
    },
    {
     "n": 29,
     "device": "ava",
     "case": "Setup (Shoppers see one price)",
     "module": "Sign In",
     "keyword": "Enter Text",
     "args": [
      "${email_field}",
      "${email}"
     ],
     "status": "PASS",
     "message": null,
     "at": 5.881,
     "elapsed": 0.041,
     "stored": {},
     "pre": "runs/devices/pool/29-pre.webp?v=4e2132dd7f",
     "found": "runs/devices/pool/29-found.webp?v=9496dfa106",
     "box": [
      31,
      244,
      382,
      273
     ]
    },
    {
     "n": 30,
     "device": "ava",
     "case": "Setup (Shoppers see one price)",
     "module": "Sign In",
     "keyword": "Enter Text",
     "args": [
      "${password_field}",
      "birch-demo"
     ],
     "status": "PASS",
     "message": null,
     "at": 5.922,
     "elapsed": 0.034,
     "stored": {},
     "pre": "runs/devices/pool/30-pre.webp?v=5070e99b11",
     "found": "runs/devices/pool/30-found.webp?v=9dccf6852a",
     "box": [
      31,
      316,
      382,
      345
     ]
    },
    {
     "n": 31,
     "device": "ava",
     "case": "Setup (Shoppers see one price)",
     "module": "Sign In",
     "keyword": "Press Element",
     "args": [
      "Sign in"
     ],
     "status": "PASS",
     "message": null,
     "at": 5.956,
     "elapsed": 0.137,
     "stored": {},
     "pre": "runs/devices/pool/31-pre.webp?v=34ec435c76",
     "found": "runs/devices/pool/31-found.webp?v=597328a199",
     "box": [
      16,
      369,
      397,
      429
     ]
    },
    {
     "n": 32,
     "device": "ava",
     "case": "Setup (Shoppers see one price)",
     "module": "Sign In",
     "keyword": "Assert Presence",
     "args": [
      "Picked for you"
     ],
     "status": "PASS",
     "message": null,
     "at": 6.093,
     "elapsed": 0.038,
     "stored": {},
     "found": "runs/devices/pool/32-found.webp?v=712a4133c3",
     "box": [
      16,
      269,
      397,
      302
     ]
    },
    {
     "n": 33,
     "device": "ava",
     "case": "Shoppers see one price",
     "module": "Find A Shoe",
     "keyword": "Enter Text",
     "args": [
      "${search_field}",
      "trail"
     ],
     "status": "PASS",
     "message": null,
     "at": 6.132,
     "elapsed": 0.033,
     "stored": {},
     "pre": "runs/devices/pool/33-pre.webp?v=766ece755d",
     "found": "runs/devices/pool/33-found.webp?v=517fc6f762",
     "box": [
      57,
      78,
      383,
      129
     ]
    },
    {
     "n": 34,
     "device": "ava",
     "case": "Shoppers see one price",
     "module": "Find A Shoe",
     "keyword": "Press Element",
     "args": [
      "Trail Runner 2"
     ],
     "status": "PASS",
     "message": null,
     "at": 6.165,
     "elapsed": 0.125,
     "stored": {},
     "pre": "runs/devices/pool/34-pre.webp?v=93400db459",
     "found": "runs/devices/pool/34-found.webp?v=13994cdb54",
     "box": [
      16,
      494,
      203,
      519
     ]
    },
    {
     "n": 35,
     "device": "ava",
     "case": "Shoppers see one price",
     "module": "Read The Price",
     "keyword": "Get Text",
     "args": [
      "${price}",
      "store_as=price"
     ],
     "status": "PASS",
     "message": null,
     "at": 6.291,
     "elapsed": 0.035,
     "stored": {
      "price": "$128 · Ships in 2 days"
     },
     "pre": "runs/devices/pool/35-pre.webp?v=5850845824",
     "found": "runs/devices/pool/35-found.webp?v=9db62044a7",
     "box": [
      16,
      361,
      397,
      387
     ]
    },
    {
     "n": 36,
     "device": "ava",
     "case": "Shoppers see one price",
     "module": "Agree On The Price",
     "keyword": "Check Across Devices",
     "args": [
      "${price}",
      "same"
     ],
     "status": "PASS",
     "message": null,
     "at": 6.327,
     "elapsed": 0.0,
     "stored": {}
    },
    {
     "n": 37,
     "device": "ben",
     "case": "Shoppers see one price",
     "module": "Agree On The Price",
     "keyword": "Check Across Devices",
     "args": [
      "${price}",
      "same"
     ],
     "status": "PASS",
     "message": null,
     "at": 2.004,
     "elapsed": 4.324,
     "stored": {}
    },
    {
     "n": 38,
     "device": "ava",
     "case": "Setup (Shopper can check out)",
     "module": "Open Birch",
     "keyword": "Launch App",
     "args": [
      "https://optics-framework.org/birch/?release=${release}"
     ],
     "status": "PASS",
     "message": null,
     "at": 6.33,
     "elapsed": 0.018,
     "stored": {}
    },
    {
     "n": 39,
     "device": "ben",
     "case": "Setup (Shopper can check out)",
     "module": "Open Birch",
     "keyword": "Launch App",
     "args": [
      "https://optics-framework.org/birch/?release=${release}"
     ],
     "status": "PASS",
     "message": null,
     "at": 6.333,
     "elapsed": 0.02,
     "stored": {}
    },
    {
     "n": 40,
     "device": "ben",
     "case": "Setup (Shopper can check out)",
     "module": "Sign In",
     "keyword": "Enter Text",
     "args": [
      "${email_field}",
      "${email}"
     ],
     "status": "PASS",
     "message": null,
     "at": 6.353,
     "elapsed": 0.045,
     "stored": {},
     "pre": "runs/devices/pool/40-pre.webp?v=b0c2c70e5f",
     "found": "runs/devices/pool/40-found.webp?v=3bd9fe1af2",
     "box": [
      40,
      311,
      463,
      348
     ]
    },
    {
     "n": 41,
     "device": "ava",
     "case": "Setup (Shopper can check out)",
     "module": "Sign In",
     "keyword": "Enter Text",
     "args": [
      "${email_field}",
      "${email}"
     ],
     "status": "PASS",
     "message": null,
     "at": 6.35,
     "elapsed": 0.055,
     "stored": {},
     "pre": "runs/devices/pool/41-pre.webp?v=4e2132dd7f",
     "found": "runs/devices/pool/41-found.webp?v=9496dfa106",
     "box": [
      31,
      244,
      382,
      273
     ]
    },
    {
     "n": 42,
     "device": "ava",
     "case": "Setup (Shopper can check out)",
     "module": "Sign In",
     "keyword": "Enter Text",
     "args": [
      "${password_field}",
      "birch-demo"
     ],
     "status": "PASS",
     "message": null,
     "at": 6.405,
     "elapsed": 0.033,
     "stored": {},
     "pre": "runs/devices/pool/42-pre.webp?v=5070e99b11",
     "found": "runs/devices/pool/42-found.webp?v=9dccf6852a",
     "box": [
      31,
      316,
      382,
      345
     ]
    },
    {
     "n": 43,
     "device": "ben",
     "case": "Setup (Shopper can check out)",
     "module": "Sign In",
     "keyword": "Enter Text",
     "args": [
      "${password_field}",
      "birch-demo"
     ],
     "status": "PASS",
     "message": null,
     "at": 6.399,
     "elapsed": 0.049,
     "stored": {},
     "pre": "runs/devices/pool/43-pre.webp?v=009bcbe7b5",
     "found": "runs/devices/pool/43-found.webp?v=a2c72778df",
     "box": [
      40,
      403,
      463,
      440
     ]
    },
    {
     "n": 44,
     "device": "ben",
     "case": "Setup (Shopper can check out)",
     "module": "Sign In",
     "keyword": "Press Element",
     "args": [
      "Sign in"
     ],
     "status": "PASS",
     "message": null,
     "at": 6.447,
     "elapsed": 0.123,
     "stored": {},
     "pre": "runs/devices/pool/44-pre.webp?v=e9a7fb40aa",
     "found": "runs/devices/pool/44-found.webp?v=5c7717da5d",
     "box": [
      20,
      470,
      482,
      546
     ]
    },
    {
     "n": 45,
     "device": "ava",
     "case": "Setup (Shopper can check out)",
     "module": "Sign In",
     "keyword": "Press Element",
     "args": [
      "Sign in"
     ],
     "status": "PASS",
     "message": null,
     "at": 6.438,
     "elapsed": 0.136,
     "stored": {},
     "pre": "runs/devices/pool/45-pre.webp?v=34ec435c76",
     "found": "runs/devices/pool/45-found.webp?v=597328a199",
     "box": [
      16,
      369,
      397,
      429
     ]
    },
    {
     "n": 46,
     "device": "ben",
     "case": "Setup (Shopper can check out)",
     "module": "Sign In",
     "keyword": "Assert Presence",
     "args": [
      "Picked for you"
     ],
     "status": "PASS",
     "message": null,
     "at": 6.571,
     "elapsed": 0.032,
     "stored": {},
     "found": "runs/devices/pool/46-found.webp?v=474b9e8de6",
     "box": [
      20,
      337,
      482,
      379
     ]
    },
    {
     "n": 47,
     "device": "ava",
     "case": "Setup (Shopper can check out)",
     "module": "Sign In",
     "keyword": "Assert Presence",
     "args": [
      "Picked for you"
     ],
     "status": "PASS",
     "message": null,
     "at": 6.575,
     "elapsed": 0.036,
     "stored": {},
     "found": "runs/devices/pool/47-found.webp?v=712a4133c3",
     "box": [
      16,
      269,
      397,
      302
     ]
    },
    {
     "n": 48,
     "device": "ben",
     "case": "Shopper can check out",
     "module": "Find A Shoe",
     "keyword": "Enter Text",
     "args": [
      "${search_field}",
      "trail"
     ],
     "status": "PASS",
     "message": null,
     "at": 6.604,
     "elapsed": 0.035,
     "stored": {},
     "pre": "runs/devices/pool/48-pre.webp?v=1295f2daf5",
     "found": "runs/devices/pool/48-found.webp?v=6333a93276",
     "box": [
      73,
      99,
      464,
      164
     ]
    },
    {
     "n": 49,
     "device": "ava",
     "case": "Shopper can check out",
     "module": "Find A Shoe",
     "keyword": "Enter Text",
     "args": [
      "${search_field}",
      "trail"
     ],
     "status": "PASS",
     "message": null,
     "at": 6.611,
     "elapsed": 0.034,
     "stored": {},
     "pre": "runs/devices/pool/49-pre.webp?v=766ece755d",
     "found": "runs/devices/pool/49-found.webp?v=517fc6f762",
     "box": [
      57,
      78,
      383,
      129
     ]
    },
    {
     "n": 50,
     "device": "ben",
     "case": "Shopper can check out",
     "module": "Find A Shoe",
     "keyword": "Press Element",
     "args": [
      "Trail Runner 2"
     ],
     "status": "PASS",
     "message": null,
     "at": 6.639,
     "elapsed": 0.129,
     "stored": {},
     "pre": "runs/devices/pool/50-pre.webp?v=1bd93c6279",
     "found": "runs/devices/pool/50-found.webp?v=1017ee33d5",
     "box": [
      20,
      622,
      246,
      654
     ]
    },
    {
     "n": 51,
     "device": "ava",
     "case": "Shopper can check out",
     "module": "Find A Shoe",
     "keyword": "Press Element",
     "args": [
      "Trail Runner 2"
     ],
     "status": "PASS",
     "message": null,
     "at": 6.646,
     "elapsed": 0.129,
     "stored": {},
     "pre": "runs/devices/pool/51-pre.webp?v=93400db459",
     "found": "runs/devices/pool/51-found.webp?v=13994cdb54",
     "box": [
      16,
      494,
      203,
      519
     ]
    },
    {
     "n": 52,
     "device": "ben",
     "case": "Shopper can check out",
     "module": "Add To Cart",
     "keyword": "Press Element",
     "args": [
      "10"
     ],
     "status": "PASS",
     "message": null,
     "at": 6.769,
     "elapsed": 0.13,
     "stored": {},
     "pre": "runs/devices/pool/52-pre.webp?v=d49c8785a8",
     "found": "runs/devices/pool/52-found.webp?v=7ebe29811c",
     "box": [
      161,
      510,
      228,
      557
     ]
    },
    {
     "n": 53,
     "device": "ava",
     "case": "Shopper can check out",
     "module": "Add To Cart",
     "keyword": "Press Element",
     "args": [
      "10"
     ],
     "status": "PASS",
     "message": null,
     "at": 6.775,
     "elapsed": 0.13,
     "stored": {},
     "pre": "runs/devices/pool/53-pre.webp?v=5850845824",
     "found": "runs/devices/pool/53-found.webp?v=f43aca160e",
     "box": [
      126,
      400,
      179,
      438
     ]
    },
    {
     "n": 54,
     "device": "ben",
     "case": "Shopper can check out",
     "module": "Add To Cart",
     "keyword": "Press Element",
     "args": [
      "Add to cart"
     ],
     "status": "PASS",
     "message": null,
     "at": 6.899,
     "elapsed": 0.135,
     "stored": {},
     "pre": "runs/devices/pool/54-pre.webp?v=94f01f023f",
     "found": "runs/devices/pool/54-found.webp?v=417bc1023c",
     "box": [
      20,
      733,
      482,
      808
     ]
    },
    {
     "n": 55,
     "device": "ava",
     "case": "Shopper can check out",
     "module": "Add To Cart",
     "keyword": "Press Element",
     "args": [
      "Add to cart"
     ],
     "status": "PASS",
     "message": null,
     "at": 6.905,
     "elapsed": 0.134,
     "stored": {},
     "pre": "runs/devices/pool/55-pre.webp?v=7336bc74e5",
     "found": "runs/devices/pool/55-found.webp?v=3c27b3fd9b",
     "box": [
      16,
      756,
      397,
      815
     ]
    },
    {
     "n": 56,
     "device": "ben",
     "case": "Shopper can check out",
     "module": "Add To Cart",
     "keyword": "Assert Presence",
     "args": [
      "Added to cart"
     ],
     "status": "PASS",
     "message": null,
     "at": 7.035,
     "elapsed": 0.033,
     "stored": {},
     "found": "runs/devices/pool/56-found.webp?v=f19c9129e0",
     "box": [
      89,
      678,
      222,
      711
     ]
    },
    {
     "n": 57,
     "device": "ava",
     "case": "Shopper can check out",
     "module": "Add To Cart",
     "keyword": "Assert Presence",
     "args": [
      "Added to cart"
     ],
     "status": "PASS",
     "message": null,
     "at": 7.04,
     "elapsed": 0.034,
     "stored": {},
     "found": "runs/devices/pool/57-found.webp?v=6c26979d21",
     "box": [
      70,
      713,
      174,
      739
     ]
    },
    {
     "n": 58,
     "device": "ben",
     "case": "Shopper can check out",
     "module": "Check Out",
     "keyword": "Press Element",
     "args": [
      "Cart"
     ],
     "status": "PASS",
     "message": null,
     "at": 7.068,
     "elapsed": 0.134,
     "stored": {},
     "pre": "runs/devices/pool/58-pre.webp?v=8ee96fc725",
     "found": "runs/devices/pool/58-found.webp?v=b55b9c4c5d",
     "box": [
      424,
      15,
      487,
      78
     ]
    },
    {
     "n": 59,
     "device": "ava",
     "case": "Shopper can check out",
     "module": "Check Out",
     "keyword": "Press Element",
     "args": [
      "Cart"
     ],
     "status": "PASS",
     "message": null,
     "at": 7.075,
     "elapsed": 0.133,
     "stored": {},
     "pre": "runs/devices/pool/59-pre.webp?v=b86709fecd",
     "found": "runs/devices/pool/59-found.webp?v=255a174f9e",
     "box": [
      352,
      12,
      401,
      61
     ]
    },
    {
     "n": 60,
     "device": "ben",
     "case": "Shopper can check out",
     "module": "Check Out",
     "keyword": "Press Element",
     "args": [
      "Check out"
     ],
     "status": "PASS",
     "message": null,
     "at": 7.203,
     "elapsed": 0.13,
     "stored": {},
     "pre": "runs/devices/pool/60-pre.webp?v=9682bf3fd1",
     "found": "runs/devices/pool/60-found.webp?v=b3480e6ccb",
     "box": [
      20,
      733,
      482,
      808
     ]
    },
    {
     "n": 61,
     "device": "ava",
     "case": "Shopper can check out",
     "module": "Check Out",
     "keyword": "Press Element",
     "args": [
      "Check out"
     ],
     "status": "PASS",
     "message": null,
     "at": 7.207,
     "elapsed": 0.133,
     "stored": {},
     "pre": "runs/devices/pool/61-pre.webp?v=c3c6403da5",
     "found": "runs/devices/pool/61-found.webp?v=dcbc2afd8e",
     "box": [
      16,
      756,
      397,
      815
     ]
    },
    {
     "n": 62,
     "device": "ava",
     "case": "Shopper can check out",
     "module": "Check Out",
     "keyword": "Assert Presence",
     "args": [
      "Order placed",
      "5"
     ],
     "status": "PASS",
     "message": null,
     "at": 7.341,
     "elapsed": 0.029,
     "stored": {},
     "found": "runs/devices/pool/62-found.webp?v=e2153fddcf",
     "box": [
      122,
      382,
      289,
      425
     ]
    },
    {
     "n": 63,
     "device": "ben",
     "case": "Shopper can check out",
     "module": "Check Out",
     "keyword": "Assert Presence",
     "args": [
      "Order placed",
      "5"
     ],
     "status": "FAIL",
     "message": "'Order placed' is not on the screen.",
     "at": 7.333,
     "elapsed": 5.023,
     "stored": {}
    }
   ],
   "lines": [
    {
     "text": "23:24:47 RUNNING  test case \"Setup (Shopper can add trail runners)\" on ben",
     "step": 0
    },
    {
     "text": "23:24:47 RUNNING    module \"Open Birch\" on ben",
     "step": 0
    },
    {
     "text": "23:24:47 RUNNING      keyword \"Launch App\" on ben",
     "step": 0
    },
    {
     "text": "23:24:47 RUNNING  test case \"Setup (Shopper can add trail runners)\" on ava",
     "step": 0
    },
    {
     "text": "23:24:47 RUNNING    module \"Open Birch\" on ava",
     "step": 0
    },
    {
     "text": "23:24:47 RUNNING      keyword \"Launch App\" on ava",
     "step": 0
    },
    {
     "text": "23:24:48 PASS         keyword \"Launch App\" on ben (0.6s)",
     "step": 0
    },
    {
     "text": "23:24:48 PASS       module \"Open Birch\" on ben (0.6s)",
     "step": 1
    },
    {
     "text": "23:24:48 RUNNING    module \"Sign In\" on ben",
     "step": 1
    },
    {
     "text": "23:24:48 RUNNING      keyword \"Enter Text\" on ben",
     "step": 1
    },
    {
     "text": "23:24:48 PASS         keyword \"Enter Text\" on ben (0.3s)",
     "step": 1
    },
    {
     "text": "23:24:48 RUNNING      keyword \"Enter Text\" on ben",
     "step": 2
    },
    {
     "text": "23:24:48 PASS         keyword \"Enter Text\" on ben (0.1s)",
     "step": 2
    },
    {
     "text": "23:24:48 RUNNING      keyword \"Press Element\" on ben",
     "step": 3
    },
    {
     "text": "23:24:48 PASS         keyword \"Press Element\" on ben (0.1s)",
     "step": 3
    },
    {
     "text": "23:24:48 RUNNING      keyword \"Assert Presence\" on ben",
     "step": 4
    },
    {
     "text": "23:24:48 PASS         keyword \"Assert Presence\" on ben (0.0s)",
     "step": 4
    },
    {
     "text": "23:24:48 PASS       module \"Sign In\" on ben (0.5s)",
     "step": 5
    },
    {
     "text": "23:24:48 PASS     test case \"Setup (Shopper can add trail runners)\" on ben (1.1s)",
     "step": 5
    },
    {
     "text": "23:24:48 RUNNING  test case \"Shopper can add trail runners\" on ben",
     "step": 5
    },
    {
     "text": "23:24:48 RUNNING    module \"Find A Shoe\" on ben",
     "step": 5
    },
    {
     "text": "23:24:48 RUNNING      keyword \"Enter Text\" on ben",
     "step": 5
    },
    {
     "text": "23:24:48 PASS         keyword \"Enter Text\" on ben (0.0s)",
     "step": 5
    },
    {
     "text": "23:24:48 RUNNING      keyword \"Press Element\" on ben",
     "step": 6
    },
    {
     "text": "23:24:48 PASS         keyword \"Press Element\" on ben (0.1s)",
     "step": 6
    },
    {
     "text": "23:24:48 PASS       module \"Find A Shoe\" on ben (0.2s)",
     "step": 7
    },
    {
     "text": "23:24:48 RUNNING    module \"Add To Cart\" on ben",
     "step": 7
    },
    {
     "text": "23:24:48 RUNNING      keyword \"Press Element\" on ben",
     "step": 7
    },
    {
     "text": "23:24:48 PASS         keyword \"Press Element\" on ben (0.1s)",
     "step": 7
    },
    {
     "text": "23:24:48 RUNNING      keyword \"Press Element\" on ben",
     "step": 8
    },
    {
     "text": "23:24:49 PASS         keyword \"Press Element\" on ben (0.1s)",
     "step": 8
    },
    {
     "text": "23:24:49 RUNNING      keyword \"Assert Presence\" on ben",
     "step": 9
    },
    {
     "text": "23:24:49 PASS         keyword \"Assert Presence\" on ben (0.0s)",
     "step": 9
    },
    {
     "text": "23:24:49 PASS       module \"Add To Cart\" on ben (0.3s)",
     "step": 10
    },
    {
     "text": "23:24:49 PASS     test case \"Shopper can add trail runners\" on ben (0.5s)",
     "step": 10
    },
    {
     "text": "23:24:49 RUNNING  test case \"Setup (Shoppers see one price)\" on ben",
     "step": 10
    },
    {
     "text": "23:24:49 RUNNING    module \"Open Birch\" on ben",
     "step": 10
    },
    {
     "text": "23:24:49 RUNNING      keyword \"Launch App\" on ben",
     "step": 10
    },
    {
     "text": "23:24:49 PASS         keyword \"Launch App\" on ben (0.0s)",
     "step": 10
    },
    {
     "text": "23:24:49 PASS       module \"Open Birch\" on ben (0.0s)",
     "step": 11
    },
    {
     "text": "23:24:49 RUNNING    module \"Sign In\" on ben",
     "step": 11
    },
    {
     "text": "23:24:49 RUNNING      keyword \"Enter Text\" on ben",
     "step": 11
    },
    {
     "text": "23:24:49 PASS         keyword \"Enter Text\" on ben (0.1s)",
     "step": 11
    },
    {
     "text": "23:24:49 RUNNING      keyword \"Enter Text\" on ben",
     "step": 12
    },
    {
     "text": "23:24:49 PASS         keyword \"Enter Text\" on ben (0.0s)",
     "step": 12
    },
    {
     "text": "23:24:49 RUNNING      keyword \"Press Element\" on ben",
     "step": 13
    },
    {
     "text": "23:24:49 PASS         keyword \"Press Element\" on ben (0.1s)",
     "step": 13
    },
    {
     "text": "23:24:49 RUNNING      keyword \"Assert Presence\" on ben",
     "step": 14
    },
    {
     "text": "23:24:49 PASS         keyword \"Assert Presence\" on ben (0.0s)",
     "step": 14
    },
    {
     "text": "23:24:49 PASS       module \"Sign In\" on ben (0.2s)",
     "step": 15
    },
    {
     "text": "23:24:49 PASS     test case \"Setup (Shoppers see one price)\" on ben (0.3s)",
     "step": 15
    },
    {
     "text": "23:24:49 RUNNING  test case \"Shoppers see one price\" on ben",
     "step": 15
    },
    {
     "text": "23:24:49 RUNNING    module \"Find A Shoe\" on ben",
     "step": 15
    },
    {
     "text": "23:24:49 RUNNING      keyword \"Enter Text\" on ben",
     "step": 15
    },
    {
     "text": "23:24:49 PASS         keyword \"Enter Text\" on ben (0.0s)",
     "step": 15
    },
    {
     "text": "23:24:49 RUNNING      keyword \"Press Element\" on ben",
     "step": 16
    },
    {
     "text": "23:24:49 PASS         keyword \"Press Element\" on ben (0.1s)",
     "step": 16
    },
    {
     "text": "23:24:49 PASS       module \"Find A Shoe\" on ben (0.2s)",
     "step": 17
    },
    {
     "text": "23:24:49 RUNNING    module \"Read The Price\" on ben",
     "step": 17
    },
    {
     "text": "23:24:49 RUNNING      keyword \"Get Text\" on ben",
     "step": 17
    },
    {
     "text": "23:24:49 PASS         keyword \"Get Text\" on ben (0.0s)",
     "step": 17
    },
    {
     "text": "23:24:49 PASS       module \"Read The Price\" on ben (0.0s)",
     "step": 18
    },
    {
     "text": "23:24:49 RUNNING    module \"Agree On The Price\" on ben",
     "step": 18
    },
    {
     "text": "23:24:49 RUNNING      keyword \"Check Across Devices\" on ben",
     "step": 18
    },
    {
     "text": "23:24:51 PASS         keyword \"Launch App\" on ava (3.7s)",
     "step": 18
    },
    {
     "text": "23:24:51 PASS       module \"Open Birch\" on ava (3.7s)",
     "step": 19
    },
    {
     "text": "23:24:51 RUNNING    module \"Sign In\" on ava",
     "step": 19
    },
    {
     "text": "23:24:51 RUNNING      keyword \"Enter Text\" on ava",
     "step": 19
    },
    {
     "text": "23:24:52 PASS         keyword \"Enter Text\" on ava (1.5s)",
     "step": 19
    },
    {
     "text": "23:24:52 RUNNING      keyword \"Enter Text\" on ava",
     "step": 20
    },
    {
     "text": "23:24:52 PASS         keyword \"Enter Text\" on ava (0.1s)",
     "step": 20
    },
    {
     "text": "23:24:52 RUNNING      keyword \"Press Element\" on ava",
     "step": 21
    },
    {
     "text": "23:24:52 PASS         keyword \"Press Element\" on ava (0.1s)",
     "step": 21
    },
    {
     "text": "23:24:52 RUNNING      keyword \"Assert Presence\" on ava",
     "step": 22
    },
    {
     "text": "23:24:53 PASS         keyword \"Assert Presence\" on ava (0.0s)",
     "step": 22
    },
    {
     "text": "23:24:53 PASS       module \"Sign In\" on ava (1.7s)",
     "step": 23
    },
    {
     "text": "23:24:53 PASS     test case \"Setup (Shopper can add trail runners)\" on ava (5.4s)",
     "step": 23
    },
    {
     "text": "23:24:53 RUNNING  test case \"Shopper can add trail runners\" on ava",
     "step": 23
    },
    {
     "text": "23:24:53 RUNNING    module \"Find A Shoe\" on ava",
     "step": 23
    },
    {
     "text": "23:24:53 RUNNING      keyword \"Enter Text\" on ava",
     "step": 23
    },
    {
     "text": "23:24:53 PASS         keyword \"Enter Text\" on ava (0.0s)",
     "step": 23
    },
    {
     "text": "23:24:53 RUNNING      keyword \"Press Element\" on ava",
     "step": 24
    },
    {
     "text": "23:24:53 PASS         keyword \"Press Element\" on ava (0.1s)",
     "step": 24
    },
    {
     "text": "23:24:53 PASS       module \"Find A Shoe\" on ava (0.2s)",
     "step": 25
    },
    {
     "text": "23:24:53 RUNNING    module \"Add To Cart\" on ava",
     "step": 25
    },
    {
     "text": "23:24:53 RUNNING      keyword \"Press Element\" on ava",
     "step": 25
    },
    {
     "text": "23:24:53 PASS         keyword \"Press Element\" on ava (0.1s)",
     "step": 25
    },
    {
     "text": "23:24:53 RUNNING      keyword \"Press Element\" on ava",
     "step": 26
    },
    {
     "text": "23:24:53 PASS         keyword \"Press Element\" on ava (0.1s)",
     "step": 26
    },
    {
     "text": "23:24:53 RUNNING      keyword \"Assert Presence\" on ava",
     "step": 27
    },
    {
     "text": "23:24:53 PASS         keyword \"Assert Presence\" on ava (0.0s)",
     "step": 27
    },
    {
     "text": "23:24:53 PASS       module \"Add To Cart\" on ava (0.3s)",
     "step": 28
    },
    {
     "text": "23:24:53 PASS     test case \"Shopper can add trail runners\" on ava (0.5s)",
     "step": 28
    },
    {
     "text": "23:24:53 RUNNING  test case \"Setup (Shoppers see one price)\" on ava",
     "step": 28
    },
    {
     "text": "23:24:53 RUNNING    module \"Open Birch\" on ava",
     "step": 28
    },
    {
     "text": "23:24:53 RUNNING      keyword \"Launch App\" on ava",
     "step": 28
    },
    {
     "text": "23:24:53 PASS         keyword \"Launch App\" on ava (0.0s)",
     "step": 28
    },
    {
     "text": "23:24:53 PASS       module \"Open Birch\" on ava (0.0s)",
     "step": 29
    },
    {
     "text": "23:24:53 RUNNING    module \"Sign In\" on ava",
     "step": 29
    },
    {
     "text": "23:24:53 RUNNING      keyword \"Enter Text\" on ava",
     "step": 29
    },
    {
     "text": "23:24:53 PASS         keyword \"Enter Text\" on ava (0.0s)",
     "step": 29
    },
    {
     "text": "23:24:53 RUNNING      keyword \"Enter Text\" on ava",
     "step": 30
    },
    {
     "text": "23:24:53 PASS         keyword \"Enter Text\" on ava (0.0s)",
     "step": 30
    },
    {
     "text": "23:24:53 RUNNING      keyword \"Press Element\" on ava",
     "step": 31
    },
    {
     "text": "23:24:53 PASS         keyword \"Press Element\" on ava (0.1s)",
     "step": 31
    },
    {
     "text": "23:24:53 RUNNING      keyword \"Assert Presence\" on ava",
     "step": 32
    },
    {
     "text": "23:24:53 PASS         keyword \"Assert Presence\" on ava (0.0s)",
     "step": 32
    },
    {
     "text": "23:24:53 PASS       module \"Sign In\" on ava (0.3s)",
     "step": 33
    },
    {
     "text": "23:24:53 PASS     test case \"Setup (Shoppers see one price)\" on ava (0.3s)",
     "step": 33
    },
    {
     "text": "23:24:53 RUNNING  test case \"Shoppers see one price\" on ava",
     "step": 33
    },
    {
     "text": "23:24:53 RUNNING    module \"Find A Shoe\" on ava",
     "step": 33
    },
    {
     "text": "23:24:53 RUNNING      keyword \"Enter Text\" on ava",
     "step": 33
    },
    {
     "text": "23:24:53 PASS         keyword \"Enter Text\" on ava (0.0s)",
     "step": 33
    },
    {
     "text": "23:24:53 RUNNING      keyword \"Press Element\" on ava",
     "step": 34
    },
    {
     "text": "23:24:53 PASS         keyword \"Press Element\" on ava (0.1s)",
     "step": 34
    },
    {
     "text": "23:24:53 PASS       module \"Find A Shoe\" on ava (0.2s)",
     "step": 35
    },
    {
     "text": "23:24:53 RUNNING    module \"Read The Price\" on ava",
     "step": 35
    },
    {
     "text": "23:24:53 RUNNING      keyword \"Get Text\" on ava",
     "step": 35
    },
    {
     "text": "23:24:53 PASS         keyword \"Get Text\" on ava (0.0s)",
     "step": 35
    },
    {
     "text": "23:24:53 PASS       module \"Read The Price\" on ava (0.0s)",
     "step": 36
    },
    {
     "text": "23:24:53 RUNNING    module \"Agree On The Price\" on ava",
     "step": 36
    },
    {
     "text": "23:24:53 RUNNING      keyword \"Check Across Devices\" on ava",
     "step": 36
    },
    {
     "text": "23:24:53 PASS         keyword \"Check Across Devices\" on ava (0.0s)",
     "step": 36
    },
    {
     "text": "23:24:53 PASS       module \"Agree On The Price\" on ava (0.0s)",
     "step": 37
    },
    {
     "text": "23:24:53 PASS     test case \"Shoppers see one price\" on ava (0.2s)",
     "step": 37
    },
    {
     "text": "23:24:53 PASS         keyword \"Check Across Devices\" on ben (4.3s)",
     "step": 37
    },
    {
     "text": "23:24:53 PASS       module \"Agree On The Price\" on ben (4.3s)",
     "step": 38
    },
    {
     "text": "23:24:53 PASS     test case \"Shoppers see one price\" on ben (4.5s)",
     "step": 38
    },
    {
     "text": "23:24:53 RUNNING  test case \"Setup (Shopper can check out)\" on ava",
     "step": 38
    },
    {
     "text": "23:24:53 RUNNING    module \"Open Birch\" on ava",
     "step": 38
    },
    {
     "text": "23:24:53 RUNNING      keyword \"Launch App\" on ava",
     "step": 38
    },
    {
     "text": "23:24:53 RUNNING  test case \"Setup (Shopper can check out)\" on ben",
     "step": 38
    },
    {
     "text": "23:24:53 RUNNING    module \"Open Birch\" on ben",
     "step": 38
    },
    {
     "text": "23:24:53 RUNNING      keyword \"Launch App\" on ben",
     "step": 38
    },
    {
     "text": "23:24:53 PASS         keyword \"Launch App\" on ava (0.0s)",
     "step": 38
    },
    {
     "text": "23:24:53 PASS       module \"Open Birch\" on ava (0.0s)",
     "step": 39
    },
    {
     "text": "23:24:53 RUNNING    module \"Sign In\" on ava",
     "step": 39
    },
    {
     "text": "23:24:53 RUNNING      keyword \"Enter Text\" on ava",
     "step": 39
    },
    {
     "text": "23:24:53 PASS         keyword \"Launch App\" on ben (0.0s)",
     "step": 39
    },
    {
     "text": "23:24:53 PASS       module \"Open Birch\" on ben (0.0s)",
     "step": 40
    },
    {
     "text": "23:24:53 RUNNING    module \"Sign In\" on ben",
     "step": 40
    },
    {
     "text": "23:24:53 RUNNING      keyword \"Enter Text\" on ben",
     "step": 40
    },
    {
     "text": "23:24:54 PASS         keyword \"Enter Text\" on ben (0.0s)",
     "step": 40
    },
    {
     "text": "23:24:54 RUNNING      keyword \"Enter Text\" on ben",
     "step": 41
    },
    {
     "text": "23:24:54 PASS         keyword \"Enter Text\" on ava (0.1s)",
     "step": 41
    },
    {
     "text": "23:24:54 RUNNING      keyword \"Enter Text\" on ava",
     "step": 42
    },
    {
     "text": "23:24:54 PASS         keyword \"Enter Text\" on ava (0.0s)",
     "step": 42
    },
    {
     "text": "23:24:54 RUNNING      keyword \"Press Element\" on ava",
     "step": 43
    },
    {
     "text": "23:24:54 PASS         keyword \"Enter Text\" on ben (0.0s)",
     "step": 43
    },
    {
     "text": "23:24:54 RUNNING      keyword \"Press Element\" on ben",
     "step": 44
    },
    {
     "text": "23:24:54 PASS         keyword \"Press Element\" on ben (0.1s)",
     "step": 44
    },
    {
     "text": "23:24:54 RUNNING      keyword \"Assert Presence\" on ben",
     "step": 45
    },
    {
     "text": "23:24:54 PASS         keyword \"Press Element\" on ava (0.1s)",
     "step": 45
    },
    {
     "text": "23:24:54 RUNNING      keyword \"Assert Presence\" on ava",
     "step": 46
    },
    {
     "text": "23:24:54 PASS         keyword \"Assert Presence\" on ben (0.0s)",
     "step": 46
    },
    {
     "text": "23:24:54 PASS       module \"Sign In\" on ben (0.2s)",
     "step": 47
    },
    {
     "text": "23:24:54 PASS     test case \"Setup (Shopper can check out)\" on ben (0.3s)",
     "step": 47
    },
    {
     "text": "23:24:54 RUNNING  test case \"Shopper can check out\" on ben",
     "step": 47
    },
    {
     "text": "23:24:54 RUNNING    module \"Find A Shoe\" on ben",
     "step": 47
    },
    {
     "text": "23:24:54 RUNNING      keyword \"Enter Text\" on ben",
     "step": 47
    },
    {
     "text": "23:24:54 PASS         keyword \"Assert Presence\" on ava (0.0s)",
     "step": 47
    },
    {
     "text": "23:24:54 PASS       module \"Sign In\" on ava (0.3s)",
     "step": 48
    },
    {
     "text": "23:24:54 PASS     test case \"Setup (Shopper can check out)\" on ava (0.3s)",
     "step": 48
    },
    {
     "text": "23:24:54 RUNNING  test case \"Shopper can check out\" on ava",
     "step": 48
    },
    {
     "text": "23:24:54 RUNNING    module \"Find A Shoe\" on ava",
     "step": 48
    },
    {
     "text": "23:24:54 RUNNING      keyword \"Enter Text\" on ava",
     "step": 48
    },
    {
     "text": "23:24:54 PASS         keyword \"Enter Text\" on ben (0.0s)",
     "step": 48
    },
    {
     "text": "23:24:54 RUNNING      keyword \"Press Element\" on ben",
     "step": 49
    },
    {
     "text": "23:24:54 PASS         keyword \"Enter Text\" on ava (0.0s)",
     "step": 49
    },
    {
     "text": "23:24:54 RUNNING      keyword \"Press Element\" on ava",
     "step": 50
    },
    {
     "text": "23:24:54 PASS         keyword \"Press Element\" on ben (0.1s)",
     "step": 50
    },
    {
     "text": "23:24:54 PASS       module \"Find A Shoe\" on ben (0.2s)",
     "step": 51
    },
    {
     "text": "23:24:54 RUNNING    module \"Add To Cart\" on ben",
     "step": 51
    },
    {
     "text": "23:24:54 RUNNING      keyword \"Press Element\" on ben",
     "step": 51
    },
    {
     "text": "23:24:54 PASS         keyword \"Press Element\" on ava (0.1s)",
     "step": 51
    },
    {
     "text": "23:24:54 PASS       module \"Find A Shoe\" on ava (0.2s)",
     "step": 52
    },
    {
     "text": "23:24:54 RUNNING    module \"Add To Cart\" on ava",
     "step": 52
    },
    {
     "text": "23:24:54 RUNNING      keyword \"Press Element\" on ava",
     "step": 52
    },
    {
     "text": "23:24:54 PASS         keyword \"Press Element\" on ben (0.1s)",
     "step": 52
    },
    {
     "text": "23:24:54 RUNNING      keyword \"Press Element\" on ben",
     "step": 53
    },
    {
     "text": "23:24:54 PASS         keyword \"Press Element\" on ava (0.1s)",
     "step": 53
    },
    {
     "text": "23:24:54 RUNNING      keyword \"Press Element\" on ava",
     "step": 54
    },
    {
     "text": "23:24:54 PASS         keyword \"Press Element\" on ben (0.1s)",
     "step": 54
    },
    {
     "text": "23:24:54 RUNNING      keyword \"Assert Presence\" on ben",
     "step": 55
    },
    {
     "text": "23:24:54 PASS         keyword \"Press Element\" on ava (0.1s)",
     "step": 55
    },
    {
     "text": "23:24:54 RUNNING      keyword \"Assert Presence\" on ava",
     "step": 56
    },
    {
     "text": "23:24:54 PASS         keyword \"Assert Presence\" on ben (0.0s)",
     "step": 56
    },
    {
     "text": "23:24:54 PASS       module \"Add To Cart\" on ben (0.3s)",
     "step": 57
    },
    {
     "text": "23:24:54 RUNNING    module \"Check Out\" on ben",
     "step": 57
    },
    {
     "text": "23:24:54 RUNNING      keyword \"Press Element\" on ben",
     "step": 57
    },
    {
     "text": "23:24:54 PASS         keyword \"Assert Presence\" on ava (0.0s)",
     "step": 57
    },
    {
     "text": "23:24:54 PASS       module \"Add To Cart\" on ava (0.3s)",
     "step": 58
    },
    {
     "text": "23:24:54 RUNNING    module \"Check Out\" on ava",
     "step": 58
    },
    {
     "text": "23:24:54 RUNNING      keyword \"Press Element\" on ava",
     "step": 58
    },
    {
     "text": "23:24:54 PASS         keyword \"Press Element\" on ben (0.1s)",
     "step": 58
    },
    {
     "text": "23:24:54 RUNNING      keyword \"Press Element\" on ben",
     "step": 59
    },
    {
     "text": "23:24:54 PASS         keyword \"Press Element\" on ava (0.1s)",
     "step": 59
    },
    {
     "text": "23:24:54 RUNNING      keyword \"Press Element\" on ava",
     "step": 60
    },
    {
     "text": "23:24:54 PASS         keyword \"Press Element\" on ben (0.1s)",
     "step": 60
    },
    {
     "text": "23:24:54 RUNNING      keyword \"Assert Presence\" on ben",
     "step": 61
    },
    {
     "text": "23:24:54 PASS         keyword \"Press Element\" on ava (0.1s)",
     "step": 61
    },
    {
     "text": "23:24:54 RUNNING      keyword \"Assert Presence\" on ava",
     "step": 62
    },
    {
     "text": "23:24:54 PASS         keyword \"Assert Presence\" on ava (0.0s)",
     "step": 62
    },
    {
     "text": "23:24:54 PASS       module \"Check Out\" on ava (0.3s)",
     "step": 63
    },
    {
     "text": "23:24:54 PASS     test case \"Shopper can check out\" on ava (0.8s)",
     "step": 63
    },
    {
     "text": "23:24:59 FAIL         keyword \"Assert Presence\" on ben (5.0s): 'Order placed' is not on the screen. [E0201]",
     "step": 63
    },
    {
     "text": "23:25:00 FAIL       module \"Check Out\" on ben (5.9s) [E0201]",
     "step": 64
    },
    {
     "text": "23:25:00 FAIL     test case \"Shopper can check out\" on ben (6.4s) [E0201]",
     "step": 64
    },
    {
     "text": "6 test case runs on 2 devices in 16.3s",
     "step": 64
    },
    {
     "text": "",
     "step": 64
    },
    {
     "text": "Differs by device:",
     "step": 64
    },
    {
     "text": "  \"Shopper can check out\": PASS on ava; FAIL on ben: 'Order placed' is not on the screen. [E0201]",
     "step": 64
    },
    {
     "text": "",
     "step": 64
    },
    {
     "text": "Report: birch-shoppers/execution_output/report.html",
     "step": 64
    }
   ],
   "files": [
    "ava-junit_output.xml",
    "ava-logs.json",
    "ben-junit_output.xml",
    "ben-logs.json",
    "terminal.txt"
   ],
   "end": {
    "ava": "runs/devices/pool/end-ava.webp?v=111dd565ca",
    "ben": "runs/devices/pool/end-ben.webp?v=bc038a52a4"
   },
   "failure": {
    "ben": "runs/devices/pool/failure-ben.webp?v=bc038a52a4"
   }
  }
 ]
};
