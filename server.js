// server.ts
import express2 from "express";
import path2 from "path";
import { fileURLToPath as fileURLToPath2 } from "url";

// server/createApp.ts
import { GoogleGenAI, Type } from "@google/genai";
import crypto from "crypto";
import dotenv from "dotenv";
import express from "express";
import fs from "fs";
import os from "os";
import path from "path";
import { fileURLToPath } from "url";

// src/utils/catalogSeed.ts
var INITIAL_CATALOG_PRODUCTS = [
  {
    "id": "BMC-001",
    "name": "Sapatilha Preta Pixol\xE9",
    "description": "",
    "department": "feminino",
    "categoryId": "fem-sapatos",
    "categoryName": "Sapatos",
    "brand": "Pixol\xE9",
    "price": 0,
    "promoPrice": null,
    "size": "",
    "color": "Preto",
    "condition": "N\xE3o especificado",
    "stockQuantity": 1,
    "images": [
      "/images/catalogo/sapatilha-preta-pixole-01.jpg"
    ],
    "createdAt": "2026-12-18T16:59:00.000Z",
    "status": "Dispon\xEDvel",
    "isFeaturedOffer": false,
    "isDemo": false
  },
  {
    "id": "BMC-002",
    "name": "Cal\xE7a Jeans Azul Dudalina",
    "description": "",
    "department": "feminino",
    "categoryId": "fem-jeans",
    "categoryName": "Jeans",
    "brand": "Dudalina",
    "price": 0,
    "promoPrice": null,
    "size": "36",
    "color": "Azul jeans",
    "condition": "N\xE3o especificado",
    "stockQuantity": 1,
    "images": [
      "/images/catalogo/calca-jeans-dudalina-01.jpg",
      "/images/catalogo/calca-jeans-dudalina-02.jpg"
    ],
    "createdAt": "2026-12-18T16:58:00.000Z",
    "status": "Dispon\xEDvel",
    "isFeaturedOffer": false,
    "isDemo": false
  },
  {
    "id": "BMC-003",
    "name": "Cal\xE7a Azul-Marinho",
    "description": "",
    "department": "feminino",
    "categoryId": "fem-calcas",
    "categoryName": "Cal\xE7as",
    "price": 0,
    "promoPrice": null,
    "size": "",
    "color": "Azul-marinho",
    "condition": "N\xE3o especificado",
    "stockQuantity": 1,
    "images": [
      "/images/catalogo/calca-alfaiataria-azul-marinho-01.jpg"
    ],
    "createdAt": "2026-12-18T16:57:00.000Z",
    "status": "Dispon\xEDvel",
    "isFeaturedOffer": false,
    "isDemo": false
  },
  {
    "id": "BMC-004",
    "name": "T\xEAnis Slip-On Bege Converse",
    "description": "",
    "department": "feminino",
    "categoryId": "fem-tenis",
    "categoryName": "T\xEAnis",
    "brand": "Converse",
    "price": 0,
    "promoPrice": null,
    "size": "",
    "color": "Bege e branco",
    "condition": "N\xE3o especificado",
    "stockQuantity": 1,
    "images": [
      "/images/catalogo/tenis-slip-on-bege-converse-01.jpg"
    ],
    "createdAt": "2026-12-18T16:56:00.000Z",
    "status": "Dispon\xEDvel",
    "isFeaturedOffer": false,
    "isDemo": false
  },
  {
    "id": "BMC-005",
    "name": "Camisa Xadrez Bege Manga Longa",
    "description": "",
    "department": "masculino",
    "categoryId": "masc-camisas",
    "categoryName": "Camisas",
    "price": 0,
    "promoPrice": null,
    "size": "",
    "color": "Bege xadrez",
    "condition": "N\xE3o especificado",
    "stockQuantity": 1,
    "images": [
      "/images/catalogo/camisa-xadrez-bege-masculina-01.jpg"
    ],
    "createdAt": "2026-12-18T16:55:00.000Z",
    "status": "Dispon\xEDvel",
    "isFeaturedOffer": false,
    "isDemo": false
  },
  {
    "id": "BMC-006",
    "name": "Camiseta Gr\xEAmio Azul e Preta",
    "description": "",
    "department": "masculino",
    "categoryId": "masc-camisetas",
    "categoryName": "Camisetas",
    "price": 0,
    "promoPrice": null,
    "size": "",
    "color": "Azul, preto e branco",
    "condition": "N\xE3o especificado",
    "stockQuantity": 1,
    "images": [
      "/images/catalogo/camiseta-gremio-azul-preta-01.jpg"
    ],
    "createdAt": "2026-12-18T16:54:00.000Z",
    "status": "Dispon\xEDvel",
    "isFeaturedOffer": false,
    "isDemo": false
  },
  {
    "id": "BMC-007",
    "name": "Jaqueta Jeans Azul Forever 21 Men",
    "description": "",
    "department": "masculino",
    "categoryId": "masc-casacos-e-jaquetas",
    "categoryName": "Casacos e jaquetas",
    "brand": "Forever 21 Men",
    "price": 0,
    "promoPrice": null,
    "size": "",
    "color": "Azul jeans",
    "condition": "N\xE3o especificado",
    "stockQuantity": 1,
    "images": [
      "/images/catalogo/jaqueta-jeans-forever-21-men-01.jpg",
      "/images/catalogo/jaqueta-jeans-forever-21-men-02.jpg"
    ],
    "createdAt": "2026-12-18T16:53:00.000Z",
    "status": "Dispon\xEDvel",
    "isFeaturedOffer": false,
    "isDemo": false
  },
  {
    "id": "BMC-008",
    "name": "Bermuda Jeans Azul Escuro Barra Dobrada",
    "description": "",
    "department": "feminino",
    "categoryId": "fem-bermudas",
    "categoryName": "Bermudas",
    "price": 0,
    "promoPrice": null,
    "size": "",
    "color": "Azul escuro",
    "condition": "N\xE3o especificado",
    "stockQuantity": 1,
    "images": [
      "/images/catalogo/bermuda-jeans-azul-escuro-01.jpg",
      "/images/catalogo/bermuda-jeans-azul-escuro-02.jpg"
    ],
    "createdAt": "2026-12-18T16:52:00.000Z",
    "status": "Dispon\xEDvel",
    "isFeaturedOffer": false,
    "isDemo": false
  },
  {
    "id": "BMC-009",
    "name": "Vestido Branco Aplica\xE7\xF5es LSJ Fashion",
    "description": "",
    "department": "feminino",
    "categoryId": "fem-vestidos",
    "categoryName": "Vestidos",
    "brand": "LSJ Fashion",
    "price": 0,
    "promoPrice": null,
    "size": "",
    "color": "Branco e prata",
    "condition": "N\xE3o especificado",
    "stockQuantity": 1,
    "images": [
      "/images/catalogo/vestido-branco-aplicacoes-lsj-01.jpg",
      "/images/catalogo/vestido-branco-aplicacoes-lsj-02.jpg"
    ],
    "createdAt": "2026-12-18T16:51:00.000Z",
    "status": "Dispon\xEDvel",
    "isFeaturedOffer": false,
    "isDemo": false
  },
  {
    "id": "BMC-010",
    "name": "Vestido Vermelho Manga Bufante",
    "description": "",
    "department": "feminino",
    "categoryId": "fem-vestidos",
    "categoryName": "Vestidos",
    "price": 0,
    "promoPrice": null,
    "size": "",
    "color": "Vermelho",
    "condition": "N\xE3o especificado",
    "stockQuantity": 1,
    "images": [
      "/images/catalogo/vestido-vermelho-manga-bufante-01.jpg"
    ],
    "createdAt": "2026-12-18T16:50:00.000Z",
    "status": "Dispon\xEDvel",
    "isFeaturedOffer": false,
    "isDemo": false
  },
  {
    "id": "BMC-011",
    "name": "Bolsa de Palha com Renda Preta",
    "description": "",
    "department": "feminino",
    "categoryId": "fem-bolsas",
    "categoryName": "Bolsas",
    "price": 0,
    "promoPrice": null,
    "size": "",
    "color": "Palha natural e preto",
    "condition": "N\xE3o especificado",
    "stockQuantity": 1,
    "images": [
      "/images/catalogo/bolsa-palha-renda-preta-01.jpg"
    ],
    "createdAt": "2026-12-18T16:49:00.000Z",
    "status": "Dispon\xEDvel",
    "isFeaturedOffer": false,
    "isDemo": false
  },
  {
    "id": "BMC-012",
    "name": "Cal\xE7a Off-White",
    "description": "",
    "department": "feminino",
    "categoryId": "fem-calcas",
    "categoryName": "Cal\xE7as",
    "price": 0,
    "promoPrice": null,
    "size": "",
    "color": "Off-white",
    "condition": "N\xE3o especificado",
    "stockQuantity": 1,
    "images": [
      "/images/catalogo/calca-sarja-off-white-01.jpg"
    ],
    "createdAt": "2026-12-18T16:48:00.000Z",
    "status": "Dispon\xEDvel",
    "isFeaturedOffer": false,
    "isDemo": false
  },
  {
    "id": "BMC-013",
    "name": "Vestido Listrado Bege e Branco LOFT",
    "description": "",
    "department": "feminino",
    "categoryId": "fem-vestidos",
    "categoryName": "Vestidos",
    "brand": "LOFT",
    "price": 0,
    "promoPrice": null,
    "size": "16",
    "color": "Bege e branco",
    "condition": "N\xE3o especificado",
    "stockQuantity": 1,
    "images": [
      "/images/catalogo/vestido-listrado-bege-branco-loft-01.jpg",
      "/images/catalogo/vestido-listrado-bege-branco-loft-02.jpg"
    ],
    "createdAt": "2026-12-18T16:47:00.000Z",
    "status": "Dispon\xEDvel",
    "isFeaturedOffer": false,
    "isDemo": false
  },
  {
    "id": "BMC-014",
    "name": "Mule Nude com Tachas Douradas Arezzo",
    "description": "",
    "department": "feminino",
    "categoryId": "fem-sapatos",
    "categoryName": "Sapatos",
    "brand": "Arezzo",
    "price": 0,
    "promoPrice": null,
    "size": "",
    "color": "Nude",
    "condition": "N\xE3o especificado",
    "stockQuantity": 1,
    "images": [
      "/images/catalogo/mule-nude-tachas-arezzo-01.jpg",
      "/images/catalogo/mule-nude-tachas-arezzo-02.jpg"
    ],
    "createdAt": "2026-12-18T16:46:00.000Z",
    "status": "Dispon\xEDvel",
    "isFeaturedOffer": false,
    "isDemo": false
  },
  {
    "id": "BMC-015",
    "name": "Saia Midi Cinza",
    "description": "",
    "department": "feminino",
    "categoryId": "fem-saias",
    "categoryName": "Saias",
    "price": 0,
    "promoPrice": null,
    "size": "",
    "color": "Cinza",
    "condition": "N\xE3o especificado",
    "stockQuantity": 1,
    "images": [
      "/images/catalogo/saia-midi-cinza-couro-sintetico-01.jpg"
    ],
    "createdAt": "2026-12-18T16:45:00.000Z",
    "status": "Dispon\xEDvel",
    "isFeaturedOffer": false,
    "isDemo": false
  },
  {
    "id": "BMC-016",
    "name": "Conjunto Blazer e Cal\xE7a Verde",
    "description": "",
    "department": "feminino",
    "categoryId": "fem-conjuntos",
    "categoryName": "Conjuntos",
    "price": 0,
    "promoPrice": null,
    "size": "",
    "color": "Verde esmeralda",
    "condition": "N\xE3o especificado",
    "stockQuantity": 1,
    "images": [
      "/images/catalogo/conjunto-terninho-verde-esmeralda-01.jpg",
      "/images/catalogo/conjunto-terninho-verde-esmeralda-02.jpg"
    ],
    "createdAt": "2026-12-18T16:44:00.000Z",
    "status": "Dispon\xEDvel",
    "isFeaturedOffer": false,
    "isDemo": false
  },
  {
    "id": "BMC-017",
    "name": "Blusa Estampada Paisley Zinzane",
    "description": "",
    "department": "feminino",
    "categoryId": "fem-blusas",
    "categoryName": "Blusas",
    "brand": "Zinzane",
    "price": 0,
    "promoPrice": null,
    "size": "P",
    "color": "Estampada",
    "condition": "N\xE3o especificado",
    "stockQuantity": 1,
    "images": [
      "/images/catalogo/blusa-paisley-zinzane-01.jpg"
    ],
    "createdAt": "2026-12-18T16:43:00.000Z",
    "status": "Dispon\xEDvel",
    "isFeaturedOffer": false,
    "isDemo": false
  },
  {
    "id": "BMC-018",
    "name": "Scarpin Preto Verniz Aline Melo",
    "description": "",
    "department": "feminino",
    "categoryId": "fem-sapatos",
    "categoryName": "Sapatos",
    "brand": "Aline Melo",
    "price": 0,
    "promoPrice": null,
    "size": "",
    "color": "Preto",
    "condition": "N\xE3o especificado",
    "stockQuantity": 1,
    "images": [
      "/images/catalogo/scarpin-preto-verniz-aline-melo-01.jpg"
    ],
    "createdAt": "2026-12-18T16:42:00.000Z",
    "status": "Dispon\xEDvel",
    "isFeaturedOffer": false,
    "isDemo": false
  },
  {
    "id": "BMC-019",
    "name": "Cal\xE7a Jeans Lavagem Clara",
    "description": "",
    "department": "feminino",
    "categoryId": "fem-jeans",
    "categoryName": "Jeans",
    "price": 0,
    "promoPrice": null,
    "size": "",
    "color": "Azul claro",
    "condition": "N\xE3o especificado",
    "stockQuantity": 1,
    "images": [
      "/images/catalogo/calca-jeans-lavagem-clara-01.jpg"
    ],
    "createdAt": "2026-12-18T16:41:00.000Z",
    "status": "Dispon\xEDvel",
    "isFeaturedOffer": false,
    "isDemo": false
  },
  {
    "id": "BMC-020",
    "name": "Vestido Longo Preto Estampa Floral",
    "description": "",
    "department": "feminino",
    "categoryId": "fem-vestidos",
    "categoryName": "Vestidos",
    "price": 0,
    "promoPrice": null,
    "size": "",
    "color": "Preto e floral",
    "condition": "N\xE3o especificado",
    "stockQuantity": 1,
    "images": [
      "/images/catalogo/vestido-longo-preto-floral-01.jpg",
      "/images/catalogo/vestido-longo-preto-floral-02.jpg"
    ],
    "createdAt": "2026-12-18T16:40:00.000Z",
    "status": "Dispon\xEDvel",
    "isFeaturedOffer": false,
    "isDemo": false
  },
  {
    "id": "BMC-021",
    "name": "Vestido Azul-Marinho com Saia Po\xE1",
    "description": "",
    "department": "feminino",
    "categoryId": "fem-vestidos",
    "categoryName": "Vestidos",
    "price": 0,
    "promoPrice": null,
    "size": "",
    "color": "Azul-marinho e branco",
    "condition": "N\xE3o especificado",
    "stockQuantity": 1,
    "images": [
      "/images/catalogo/vestido-azul-marinho-poa-01.jpg"
    ],
    "createdAt": "2026-12-18T16:39:00.000Z",
    "status": "Dispon\xEDvel",
    "isFeaturedOffer": false,
    "isDemo": false
  },
  {
    "id": "BMC-022",
    "name": "Camisa Manga Curta Verde Petr\xF3leo Polo Wear",
    "description": "",
    "department": "masculino",
    "categoryId": "masc-camisas",
    "categoryName": "Camisas",
    "brand": "Polo Wear",
    "price": 0,
    "promoPrice": null,
    "size": "",
    "color": "Verde petr\xF3leo",
    "condition": "N\xE3o especificado",
    "stockQuantity": 1,
    "images": [
      "/images/catalogo/camisa-polo-wear-verde-petroleo-01.jpg"
    ],
    "createdAt": "2026-12-18T16:38:00.000Z",
    "status": "Dispon\xEDvel",
    "isFeaturedOffer": false,
    "isDemo": false
  },
  {
    "id": "BMC-023",
    "name": "Blusa Alongada Floral Zinzane",
    "description": "",
    "department": "feminino",
    "categoryId": "fem-blusas",
    "categoryName": "Blusas",
    "brand": "Zinzane",
    "price": 0,
    "promoPrice": null,
    "size": "",
    "color": "Creme floral",
    "condition": "N\xE3o especificado",
    "stockQuantity": 1,
    "images": [
      "/images/catalogo/blusa-tunica-floral-zinzane-01.jpg"
    ],
    "createdAt": "2026-12-18T16:37:00.000Z",
    "status": "Dispon\xEDvel",
    "isFeaturedOffer": false,
    "isDemo": false
  },
  {
    "id": "BMC-024",
    "name": "Mocassim Preto Corrente Dourada Beira Rio",
    "description": "",
    "department": "feminino",
    "categoryId": "fem-sapatos",
    "categoryName": "Sapatos",
    "brand": "Beira Rio",
    "price": 0,
    "promoPrice": null,
    "size": "",
    "color": "Preto",
    "condition": "N\xE3o especificado",
    "stockQuantity": 1,
    "images": [
      "/images/catalogo/mocassim-preto-corrente-beira-rio-01.jpg"
    ],
    "createdAt": "2026-12-18T16:36:00.000Z",
    "status": "Dispon\xEDvel",
    "isFeaturedOffer": false,
    "isDemo": false
  },
  {
    "id": "BMC-025",
    "name": "Bermuda Camuflada Masculina",
    "description": "",
    "department": "masculino",
    "categoryId": "masc-bermudas",
    "categoryName": "Bermudas",
    "price": 0,
    "promoPrice": null,
    "size": "",
    "color": "Camuflado",
    "condition": "N\xE3o especificado",
    "stockQuantity": 1,
    "images": [
      "/images/catalogo/bermuda-camuflada-masculina-01.jpg"
    ],
    "createdAt": "2026-12-18T16:35:00.000Z",
    "status": "Dispon\xEDvel",
    "isFeaturedOffer": false,
    "isDemo": false
  },
  {
    "id": "BMC-026",
    "name": "Cal\xE7a Risca de Giz Preta Hering",
    "description": "",
    "department": "feminino",
    "categoryId": "fem-calcas",
    "categoryName": "Cal\xE7as",
    "brand": "Hering",
    "price": 0,
    "promoPrice": null,
    "size": "34",
    "color": "Preto risca de giz",
    "condition": "N\xE3o especificado",
    "stockQuantity": 1,
    "images": [
      "/images/catalogo/calca-risca-de-giz-preta-hering-01.jpg",
      "/images/catalogo/calca-risca-de-giz-preta-hering-02.jpg"
    ],
    "createdAt": "2026-12-18T16:34:00.000Z",
    "status": "Dispon\xEDvel",
    "isFeaturedOffer": false,
    "isDemo": false
  },
  {
    "id": "BMC-027",
    "name": "Jardineira Jeans Longa",
    "description": "",
    "department": "feminino",
    "categoryId": "fem-macacoes",
    "categoryName": "Macac\xF5es",
    "price": 0,
    "promoPrice": null,
    "size": "",
    "color": "Azul jeans",
    "condition": "N\xE3o especificado",
    "stockQuantity": 1,
    "images": [
      "/images/catalogo/jardineira-jeans-longa-01.jpg",
      "/images/catalogo/jardineira-jeans-longa-02.jpg"
    ],
    "createdAt": "2026-12-18T16:33:00.000Z",
    "status": "Dispon\xEDvel",
    "isFeaturedOffer": false,
    "isDemo": false
  },
  {
    "id": "BMC-028",
    "name": "Camiseta Preta Stranger Things",
    "description": "",
    "department": "masculino",
    "categoryId": "masc-camisetas",
    "categoryName": "Camisetas",
    "price": 0,
    "promoPrice": null,
    "size": "",
    "color": "Preto",
    "condition": "N\xE3o especificado",
    "stockQuantity": 1,
    "images": [
      "/images/catalogo/camiseta-preta-stranger-things-01.jpg"
    ],
    "createdAt": "2026-12-18T16:32:00.000Z",
    "status": "Dispon\xEDvel",
    "isFeaturedOffer": false,
    "isDemo": false
  },
  {
    "id": "BMC-029",
    "name": "Cal\xE7a Preta Faixa Lateral Branca Zara",
    "description": "",
    "department": "feminino",
    "categoryId": "fem-calcas",
    "categoryName": "Cal\xE7as",
    "brand": "Zara Trafaluc",
    "price": 0,
    "promoPrice": null,
    "size": "",
    "color": "Preto e branco",
    "condition": "N\xE3o especificado",
    "stockQuantity": 1,
    "images": [
      "/images/catalogo/calca-preta-faixa-lateral-zara-01.jpg",
      "/images/catalogo/calca-preta-faixa-lateral-zara-02.jpg"
    ],
    "createdAt": "2026-12-18T16:31:00.000Z",
    "status": "Dispon\xEDvel",
    "isFeaturedOffer": false,
    "isDemo": false
  },
  {
    "id": "BMC-030",
    "name": "Bermuda Azul-Marinho X Casual",
    "description": "",
    "department": "masculino",
    "categoryId": "masc-bermudas",
    "categoryName": "Bermudas",
    "brand": "X Casual",
    "price": 0,
    "promoPrice": null,
    "size": "",
    "color": "Azul-marinho",
    "condition": "N\xE3o especificado",
    "stockQuantity": 1,
    "images": [
      "/images/catalogo/bermuda-azul-marinho-x-casual-01.jpg",
      "/images/catalogo/bermuda-azul-marinho-x-casual-02.jpg"
    ],
    "createdAt": "2026-12-18T16:30:00.000Z",
    "status": "Dispon\xEDvel",
    "isFeaturedOffer": false,
    "isDemo": false
  },
  {
    "id": "BMC-031",
    "name": "Short Jeans Degrad\xEA Lan\xE7a Perfume",
    "description": "",
    "department": "feminino",
    "categoryId": "fem-shorts",
    "categoryName": "Shorts",
    "brand": "Lan\xE7a Perfume",
    "price": 0,
    "promoPrice": null,
    "size": "",
    "color": "Jeans degrad\xEA",
    "condition": "N\xE3o especificado",
    "stockQuantity": 1,
    "images": [
      "/images/catalogo/short-jeans-degrade-lanca-perfume-01.jpg",
      "/images/catalogo/short-jeans-degrade-lanca-perfume-02.jpg"
    ],
    "createdAt": "2026-12-18T16:29:00.000Z",
    "status": "Dispon\xEDvel",
    "isFeaturedOffer": false,
    "isDemo": false
  },
  {
    "id": "BMC-032",
    "name": "Bolsa Transversal Textura Croco Caramelo",
    "description": "",
    "department": "feminino",
    "categoryId": "fem-bolsas",
    "categoryName": "Bolsas",
    "price": 0,
    "promoPrice": null,
    "size": "",
    "color": "Caramelo",
    "condition": "N\xE3o especificado",
    "stockQuantity": 1,
    "images": [
      "/images/catalogo/bolsa-transversal-croco-caramelo-01.jpg"
    ],
    "createdAt": "2026-12-18T16:28:00.000Z",
    "status": "Dispon\xEDvel",
    "isFeaturedOffer": false,
    "isDemo": false
  },
  {
    "id": "BMC-033",
    "name": "Bermuda Masculina Branca",
    "description": "",
    "department": "masculino",
    "categoryId": "masc-bermudas",
    "categoryName": "Bermudas",
    "price": 0,
    "promoPrice": null,
    "size": "",
    "color": "Branco",
    "condition": "N\xE3o especificado",
    "stockQuantity": 1,
    "images": [
      "/images/catalogo/bermuda-masculina-branca-01.jpg"
    ],
    "createdAt": "2026-12-18T16:27:00.000Z",
    "status": "Dispon\xEDvel",
    "isFeaturedOffer": false,
    "isDemo": false
  },
  {
    "id": "BMC-034",
    "name": "Vestido Branco Sem Mangas",
    "description": "",
    "department": "feminino",
    "categoryId": "fem-vestidos",
    "categoryName": "Vestidos",
    "price": 0,
    "promoPrice": null,
    "size": "",
    "color": "Branco",
    "condition": "N\xE3o especificado",
    "stockQuantity": 1,
    "images": [
      "/images/catalogo/vestido-branco-assimetrico-01.jpg"
    ],
    "createdAt": "2026-12-18T16:26:00.000Z",
    "status": "Dispon\xEDvel",
    "isFeaturedOffer": false,
    "isDemo": false
  },
  {
    "id": "BMC-035",
    "name": "Camisa Azul Manga Curta Work",
    "description": "",
    "department": "masculino",
    "categoryId": "masc-camisas",
    "categoryName": "Camisas",
    "brand": "Work",
    "price": 0,
    "promoPrice": null,
    "size": "5",
    "color": "Azul",
    "condition": "N\xE3o especificado",
    "stockQuantity": 1,
    "images": [
      "/images/catalogo/camisa-azul-manga-curta-work-01.jpg",
      "/images/catalogo/camisa-azul-manga-curta-work-02.jpg"
    ],
    "createdAt": "2026-12-18T16:25:00.000Z",
    "status": "Dispon\xEDvel",
    "isFeaturedOffer": false,
    "isDemo": false
  },
  {
    "id": "BMC-036",
    "name": "Bolsa de Croch\xEA Listrada Bege e Cru",
    "description": "",
    "department": "feminino",
    "categoryId": "fem-bolsas",
    "categoryName": "Bolsas",
    "price": 0,
    "promoPrice": null,
    "size": "",
    "color": "Bege e cru",
    "condition": "N\xE3o especificado",
    "stockQuantity": 1,
    "images": [
      "/images/catalogo/bolsa-croche-listrada-bege-cru-01.jpg"
    ],
    "createdAt": "2026-12-18T16:24:00.000Z",
    "status": "Dispon\xEDvel",
    "isFeaturedOffer": false,
    "isDemo": false
  },
  {
    "id": "BMC-037",
    "name": "Moletom Cinza Estampa Manga Zara",
    "description": "",
    "department": "feminino",
    "categoryId": "fem-casacos-e-jaquetas",
    "categoryName": "Casacos e jaquetas",
    "brand": "Zara Trafaluc",
    "price": 0,
    "promoPrice": null,
    "size": "",
    "color": "Cinza",
    "condition": "N\xE3o especificado",
    "stockQuantity": 1,
    "images": [
      "/images/catalogo/moletom-cinza-zara-trafaluc-01.jpg",
      "/images/catalogo/moletom-cinza-zara-trafaluc-02.jpg"
    ],
    "createdAt": "2026-12-18T16:23:00.000Z",
    "status": "Dispon\xEDvel",
    "isFeaturedOffer": false,
    "isDemo": false
  },
  {
    "id": "BMC-038",
    "name": "Conjunto Cropped e Short Floral",
    "description": "",
    "department": "feminino",
    "categoryId": "fem-conjuntos",
    "categoryName": "Conjuntos",
    "price": 0,
    "promoPrice": null,
    "size": "",
    "color": "Floral laranja e verde",
    "condition": "N\xE3o especificado",
    "stockQuantity": 1,
    "images": [
      "/images/catalogo/conjunto-cropped-short-floral-01.jpg"
    ],
    "createdAt": "2026-12-18T16:22:00.000Z",
    "status": "Dispon\xEDvel",
    "isFeaturedOffer": false,
    "isDemo": false
  },
  {
    "id": "BMC-039",
    "name": "Camisa Social Listrada Vinho e Branca Fiescot",
    "description": "",
    "department": "masculino",
    "categoryId": "masc-camisas",
    "categoryName": "Camisas",
    "brand": "Fiescot",
    "price": 0,
    "promoPrice": null,
    "size": "",
    "color": "Vinho e branco",
    "condition": "N\xE3o especificado",
    "stockQuantity": 1,
    "images": [
      "/images/catalogo/camisa-social-listrada-fiescot-01.jpg",
      "/images/catalogo/camisa-social-listrada-fiescot-02.jpg"
    ],
    "createdAt": "2026-12-18T16:21:00.000Z",
    "status": "Dispon\xEDvel",
    "isFeaturedOffer": false,
    "isDemo": false
  },
  {
    "id": "BMC-040",
    "name": "Su\xE9ter Verde Oliva Gola V Zara Man",
    "description": "",
    "department": "masculino",
    "categoryId": "masc-casacos-e-jaquetas",
    "categoryName": "Casacos e jaquetas",
    "brand": "Zara Man",
    "price": 0,
    "promoPrice": null,
    "size": "",
    "color": "Verde oliva",
    "condition": "N\xE3o especificado",
    "stockQuantity": 1,
    "images": [
      "/images/catalogo/sueter-verde-oliva-zara-man-01.jpg",
      "/images/catalogo/sueter-verde-oliva-zara-man-02.jpg"
    ],
    "createdAt": "2026-12-18T16:20:00.000Z",
    "status": "Dispon\xEDvel",
    "isFeaturedOffer": false,
    "isDemo": false
  },
  {
    "id": "BMC-041",
    "name": "Jaqueta Jeans Broche Borboleta Guaran\xE1 Brasil",
    "description": "",
    "department": "feminino",
    "categoryId": "fem-casacos-e-jaquetas",
    "categoryName": "Casacos e jaquetas",
    "brand": "Guaran\xE1 Brasil",
    "price": 0,
    "promoPrice": null,
    "size": "",
    "color": "Azul jeans",
    "condition": "N\xE3o especificado",
    "stockQuantity": 1,
    "images": [
      "/images/catalogo/jaqueta-jeans-guarana-brasil-01.jpg",
      "/images/catalogo/jaqueta-jeans-guarana-brasil-02.jpg",
      "/images/catalogo/jaqueta-jeans-guarana-brasil-03.jpg"
    ],
    "createdAt": "2026-12-18T16:19:00.000Z",
    "status": "Dispon\xEDvel",
    "isFeaturedOffer": false,
    "isDemo": false
  },
  {
    "id": "BMC-042",
    "name": "Vestido Branco Laise Clockhouse",
    "description": "",
    "department": "feminino",
    "categoryId": "fem-vestidos",
    "categoryName": "Vestidos",
    "brand": "Clockhouse",
    "price": 0,
    "promoPrice": null,
    "size": "",
    "color": "Branco",
    "condition": "N\xE3o especificado",
    "stockQuantity": 1,
    "images": [
      "/images/catalogo/vestido-branco-laise-clockhouse-01.jpg",
      "/images/catalogo/vestido-branco-laise-clockhouse-02.jpg"
    ],
    "createdAt": "2026-12-18T16:18:00.000Z",
    "status": "Dispon\xEDvel",
    "isFeaturedOffer": false,
    "isDemo": false
  },
  {
    "id": "BMC-043",
    "name": "Camiseta Preta Rolling Stones",
    "description": "",
    "department": "masculino",
    "categoryId": "masc-camisetas",
    "categoryName": "Camisetas",
    "price": 0,
    "promoPrice": null,
    "size": "",
    "color": "Preto",
    "condition": "N\xE3o especificado",
    "stockQuantity": 1,
    "images": [
      "/images/catalogo/camiseta-preta-rolling-stones-01.jpg",
      "/images/catalogo/camiseta-preta-rolling-stones-02.jpg"
    ],
    "createdAt": "2026-12-18T16:17:00.000Z",
    "status": "Dispon\xEDvel",
    "isFeaturedOffer": false,
    "isDemo": false
  },
  {
    "id": "BMC-044",
    "name": "Blusa Branca Decote V Cortelle",
    "description": "",
    "department": "feminino",
    "categoryId": "fem-blusas",
    "categoryName": "Blusas",
    "brand": "Cortelle",
    "price": 0,
    "promoPrice": null,
    "size": "P",
    "color": "Branco",
    "condition": "N\xE3o especificado",
    "stockQuantity": 1,
    "images": [
      "/images/catalogo/blusa-branca-decote-v-cortelle-01.jpg",
      "/images/catalogo/blusa-branca-decote-v-cortelle-02.jpg"
    ],
    "createdAt": "2026-12-18T16:16:00.000Z",
    "status": "Dispon\xEDvel",
    "isFeaturedOffer": false,
    "isDemo": false
  },
  {
    "id": "BMC-045",
    "name": "Vestido Curto Vermelho Estampado",
    "description": "",
    "department": "feminino",
    "categoryId": "fem-vestidos",
    "categoryName": "Vestidos",
    "price": 0,
    "promoPrice": null,
    "size": "",
    "color": "Vermelho estampado",
    "condition": "N\xE3o especificado",
    "stockQuantity": 1,
    "images": [
      "/images/catalogo/vestido-curto-vermelho-estampado-01.jpg"
    ],
    "createdAt": "2026-12-18T16:15:00.000Z",
    "status": "Dispon\xEDvel",
    "isFeaturedOffer": false,
    "isDemo": false
  },
  {
    "id": "BMC-046",
    "name": "Vestido Branco Renda Lateral Cortelle",
    "description": "",
    "department": "feminino",
    "categoryId": "fem-vestidos",
    "categoryName": "Vestidos",
    "brand": "Cortelle",
    "price": 0,
    "promoPrice": null,
    "size": "P",
    "color": "Branco",
    "condition": "N\xE3o especificado",
    "stockQuantity": 1,
    "images": [
      "/images/catalogo/vestido-branco-renda-lateral-cortelle-01.jpg",
      "/images/catalogo/vestido-branco-renda-lateral-cortelle-02.jpg"
    ],
    "createdAt": "2026-12-18T16:14:00.000Z",
    "status": "Dispon\xEDvel",
    "isFeaturedOffer": false,
    "isDemo": false
  },
  {
    "id": "BMC-047",
    "name": "Camisa Xadrez Azul e Vermelha Converse All Star",
    "description": "",
    "department": "masculino",
    "categoryId": "masc-camisas",
    "categoryName": "Camisas",
    "brand": "Converse All Star",
    "price": 0,
    "promoPrice": null,
    "size": "M",
    "color": "Azul e vermelho xadrez",
    "condition": "N\xE3o especificado",
    "stockQuantity": 1,
    "images": [
      "/images/catalogo/camisa-xadrez-converse-all-star-01.jpg"
    ],
    "createdAt": "2026-12-18T16:13:00.000Z",
    "status": "Dispon\xEDvel",
    "isFeaturedOffer": false,
    "isDemo": false
  },
  {
    "id": "BMC-048",
    "name": "Cal\xE7a Estampada Preto e Branco Cortelle",
    "description": "",
    "department": "feminino",
    "categoryId": "fem-calcas",
    "categoryName": "Cal\xE7as",
    "brand": "Cortelle",
    "price": 0,
    "promoPrice": null,
    "size": "40",
    "color": "Preto e branco",
    "condition": "N\xE3o especificado",
    "stockQuantity": 1,
    "images": [
      "/images/catalogo/calca-estampada-pb-cortelle-01.jpg",
      "/images/catalogo/calca-estampada-pb-cortelle-02.jpg"
    ],
    "createdAt": "2026-12-18T16:12:00.000Z",
    "status": "Dispon\xEDvel",
    "isFeaturedOffer": false,
    "isDemo": false
  },
  {
    "id": "BMC-049",
    "name": "Vestido Preto Paet\xEAs Al\xE7as Finas",
    "description": "",
    "department": "feminino",
    "categoryId": "fem-vestidos",
    "categoryName": "Vestidos",
    "price": 0,
    "promoPrice": null,
    "size": "",
    "color": "Preto",
    "condition": "N\xE3o especificado",
    "stockQuantity": 1,
    "images": [
      "/images/catalogo/vestido-preto-paetes-alcas-01.jpg"
    ],
    "createdAt": "2026-12-18T16:11:00.000Z",
    "status": "Dispon\xEDvel",
    "isFeaturedOffer": false,
    "isDemo": false
  },
  {
    "id": "BMC-050",
    "name": "T\xEAnis Esportivo Cinza e Verde-\xC1gua Asics",
    "description": "",
    "department": "feminino",
    "categoryId": "fem-tenis",
    "categoryName": "T\xEAnis",
    "brand": "Asics",
    "price": 0,
    "promoPrice": null,
    "size": "",
    "color": "Cinza e verde-\xE1gua",
    "condition": "N\xE3o especificado",
    "stockQuantity": 1,
    "images": [
      "/images/catalogo/tenis-esportivo-asics-cinza-verde-01.jpg"
    ],
    "createdAt": "2026-12-18T16:10:00.000Z",
    "status": "Dispon\xEDvel",
    "isFeaturedOffer": false,
    "isDemo": false
  },
  {
    "id": "BMC-051",
    "name": "T\xEAnis Converse Estampado Preto e Branco",
    "description": "",
    "department": "feminino",
    "categoryId": "fem-tenis",
    "categoryName": "T\xEAnis",
    "brand": "Converse",
    "price": 0,
    "promoPrice": null,
    "size": "",
    "color": "Preto e branco",
    "condition": "N\xE3o especificado",
    "stockQuantity": 1,
    "images": [
      "/images/catalogo/tenis-converse-estampado-pb-01.jpg"
    ],
    "createdAt": "2026-12-18T16:09:00.000Z",
    "status": "Dispon\xEDvel",
    "isFeaturedOffer": false,
    "isDemo": false
  },
  {
    "id": "BMC-052",
    "name": "Sand\xE1lia Infantil Rosa Minnie",
    "description": "",
    "department": "feminino",
    "categoryId": "fem-sandalias",
    "categoryName": "Sand\xE1lias",
    "price": 0,
    "promoPrice": null,
    "size": "",
    "color": "Rosa",
    "condition": "N\xE3o especificado",
    "stockQuantity": 1,
    "images": [
      "/images/catalogo/sandalia-infantil-rosa-minnie-01.jpg"
    ],
    "createdAt": "2026-12-18T16:08:00.000Z",
    "status": "Dispon\xEDvel",
    "isFeaturedOffer": false,
    "isDemo": false
  },
  {
    "id": "BMC-053",
    "name": "Cal\xE7a Xadrez Cinza",
    "description": "",
    "department": "feminino",
    "categoryId": "fem-calcas",
    "categoryName": "Cal\xE7as",
    "price": 0,
    "promoPrice": null,
    "size": "",
    "color": "Cinza xadrez",
    "condition": "N\xE3o especificado",
    "stockQuantity": 1,
    "images": [
      "/images/catalogo/calca-xadrez-cinza-01.jpg"
    ],
    "createdAt": "2026-12-18T16:07:00.000Z",
    "status": "Dispon\xEDvel",
    "isFeaturedOffer": false,
    "isDemo": false
  },
  {
    "id": "BMC-054",
    "name": "T\xEAnis Infantil Azul Claro com La\xE7o",
    "description": "",
    "department": "feminino",
    "categoryId": "fem-tenis",
    "categoryName": "T\xEAnis",
    "price": 0,
    "promoPrice": null,
    "size": "",
    "color": "Azul claro",
    "condition": "N\xE3o especificado",
    "stockQuantity": 1,
    "images": [
      "/images/catalogo/tenis-infantil-azul-claro-laco-01.jpg"
    ],
    "createdAt": "2026-12-18T16:06:00.000Z",
    "status": "Dispon\xEDvel",
    "isFeaturedOffer": false,
    "isDemo": false
  },
  {
    "id": "BMC-055",
    "name": "Vestido Preto Texturizado Decote V",
    "description": "",
    "department": "feminino",
    "categoryId": "fem-vestidos",
    "categoryName": "Vestidos",
    "price": 0,
    "promoPrice": null,
    "size": "",
    "color": "Preto",
    "condition": "N\xE3o especificado",
    "stockQuantity": 1,
    "images": [
      "/images/catalogo/vestido-preto-texturizado-decote-v-01.jpg"
    ],
    "createdAt": "2026-12-18T16:05:00.000Z",
    "status": "Dispon\xEDvel",
    "isFeaturedOffer": false,
    "isDemo": false
  },
  {
    "id": "BMC-056",
    "name": "T\xEAnis Casual Preto Sola Amarela",
    "description": "",
    "department": "masculino",
    "categoryId": "masc-tenis",
    "categoryName": "T\xEAnis",
    "price": 0,
    "promoPrice": null,
    "size": "",
    "color": "Preto, branco e amarelo",
    "condition": "N\xE3o especificado",
    "stockQuantity": 1,
    "images": [
      "/images/catalogo/tenis-casual-preto-sola-amarela-01.jpg"
    ],
    "createdAt": "2026-12-18T16:04:00.000Z",
    "status": "Dispon\xEDvel",
    "isFeaturedOffer": false,
    "isDemo": false
  },
  {
    "id": "BMC-057",
    "name": "Sapatilha Infantil Rosa Mini Melissa",
    "description": "",
    "department": "feminino",
    "categoryId": "fem-sapatos",
    "categoryName": "Sapatos",
    "brand": "Mini Melissa",
    "price": 0,
    "promoPrice": null,
    "size": "",
    "color": "Rosa",
    "condition": "N\xE3o especificado",
    "stockQuantity": 1,
    "images": [
      "/images/catalogo/sapatilha-infantil-rosa-mini-melissa-01.jpg"
    ],
    "createdAt": "2026-12-18T16:03:00.000Z",
    "status": "Dispon\xEDvel",
    "isFeaturedOffer": false,
    "isDemo": false
  },
  {
    "id": "BMC-058",
    "name": "Camiseta Preta Estampada Cavalera",
    "description": "",
    "department": "masculino",
    "categoryId": "masc-camisetas",
    "categoryName": "Camisetas",
    "brand": "Cavalera",
    "price": 0,
    "promoPrice": null,
    "size": "",
    "color": "Preto",
    "condition": "N\xE3o especificado",
    "stockQuantity": 1,
    "images": [
      "/images/catalogo/camiseta-preta-cavalera-01.jpg",
      "/images/catalogo/camiseta-preta-cavalera-02.jpg"
    ],
    "createdAt": "2026-12-18T16:02:00.000Z",
    "status": "Dispon\xEDvel",
    "isFeaturedOffer": false,
    "isDemo": false
  },
  {
    "id": "BMC-059",
    "name": "Mocassim Preto Piccadilly",
    "description": "",
    "department": "feminino",
    "categoryId": "fem-sapatos",
    "categoryName": "Sapatos",
    "brand": "Piccadilly",
    "price": 0,
    "promoPrice": null,
    "size": "",
    "color": "Preto",
    "condition": "N\xE3o especificado",
    "stockQuantity": 1,
    "images": [
      "/images/catalogo/mocassim-preto-piccadilly-01.jpg"
    ],
    "createdAt": "2026-12-18T16:01:00.000Z",
    "status": "Dispon\xEDvel",
    "isFeaturedOffer": false,
    "isDemo": false
  },
  {
    "id": "BMC-060",
    "name": "Camisa Xadrez Azul Manga Curta Sergio",
    "description": "",
    "department": "masculino",
    "categoryId": "masc-camisas",
    "categoryName": "Camisas",
    "brand": "Sergio",
    "price": 0,
    "promoPrice": null,
    "size": "GG/XG",
    "color": "Azul xadrez",
    "condition": "N\xE3o especificado",
    "stockQuantity": 1,
    "images": [
      "/images/catalogo/camisa-xadrez-azul-sergio-01.jpg",
      "/images/catalogo/camisa-xadrez-azul-sergio-02.jpg"
    ],
    "createdAt": "2026-12-18T16:00:00.000Z",
    "status": "Dispon\xEDvel",
    "isFeaturedOffer": false,
    "isDemo": false
  },
  {
    "id": "BMC-061",
    "name": "Vestido Preto Detalhe Brilho e Z\xEDper",
    "description": "",
    "department": "feminino",
    "categoryId": "fem-vestidos",
    "categoryName": "Vestidos",
    "price": 0,
    "promoPrice": null,
    "size": "",
    "color": "Preto",
    "condition": "N\xE3o especificado",
    "stockQuantity": 1,
    "images": [
      "/images/catalogo/vestido-preto-brilho-ziper-01.jpg"
    ],
    "createdAt": "2026-12-18T15:59:00.000Z",
    "status": "Dispon\xEDvel",
    "isFeaturedOffer": false,
    "isDemo": false
  },
  {
    "id": "BMC-062",
    "name": "Sand\xE1lia Caramelo Tiras Cruzadas Usaflex",
    "description": "",
    "department": "feminino",
    "categoryId": "fem-sandalias",
    "categoryName": "Sand\xE1lias",
    "brand": "Usaflex",
    "price": 0,
    "promoPrice": null,
    "size": "",
    "color": "Caramelo e bege",
    "condition": "N\xE3o especificado",
    "stockQuantity": 1,
    "images": [
      "/images/catalogo/sandalia-caramelo-usaflex-01.jpg"
    ],
    "createdAt": "2026-12-18T15:58:00.000Z",
    "status": "Dispon\xEDvel",
    "isFeaturedOffer": false,
    "isDemo": false
  }
];

// src/utils/demoArchive.ts
var DEMO_CONTENT_CLASSIFICATION = "IMAGEM DEMONSTRATIVA \u2014 N\xC3O COMERCIALIZ\xC1VEL";
var INITIAL_DEMO_SHOWCASE_IMAGES = [
  {
    id: "DEMO-IMG-01",
    contentType: DEMO_CONTENT_CLASSIFICATION,
    imageUrl: "/images/acervo/IMG_20261214_141937039_c39d7e7d.jpg",
    department: "feminino",
    categoryId: "fem-vestidos",
    categoryName: "Vestidos",
    title: "Vestido longo branco com bolsa de palha e colar",
    visualNotes: "Manequim feminino completo exibindo vestido longo fluido branco, bolsa tiracolo em palha natural e colar de estrela-do-mar turquesa.",
    placements: ["department_banner", "category_showcase", "department_showcase"],
    needsConfirmation: false,
    active: true,
    createdAt: "2026-12-14T14:19:37.000Z"
  },
  {
    id: "DEMO-IMG-02",
    contentType: DEMO_CONTENT_CLASSIFICATION,
    imageUrl: "/images/acervo/IMG_20261214_141946891_d3cab3a5.jpg",
    department: "feminino",
    categoryId: "fem-vestidos",
    categoryName: "Vestidos",
    title: "Vestidos e bolsas em exposi\xE7\xE3o dupla na entrada",
    visualNotes: "Dois manequins femininos: vestido curto vermelho com bolsa matelass\xEA preta e vestido longo branco fluido.",
    placements: ["category_showcase", "department_showcase"],
    needsConfirmation: false,
    active: true,
    createdAt: "2026-12-14T14:19:46.000Z"
  },
  {
    id: "DEMO-IMG-03",
    contentType: DEMO_CONTENT_CLASSIFICATION,
    imageUrl: "/images/acervo/IMG_20261214_142146510_74274666.jpg",
    department: "feminino",
    categoryId: "fem-blusas",
    categoryName: "Blusas",
    title: "Arara de blusas femininas em renda e tons claros",
    visualNotes: "Sequ\xEAncia de blusas femininas em renda off-white, bege e estampas suaves organizadas em cabides.",
    placements: ["category_showcase", "department_showcase"],
    needsConfirmation: false,
    active: true,
    createdAt: "2026-12-14T14:21:46.000Z"
  },
  {
    id: "DEMO-IMG-04",
    contentType: DEMO_CONTENT_CLASSIFICATION,
    imageUrl: "/images/acervo/IMG_20261214_142252759_2c0fe785.jpg",
    department: "feminino",
    categoryId: "fem-sapatos",
    categoryName: "Sapatos",
    title: "Vitrine variada de scarpins, sand\xE1lias e sapatos femininos",
    visualNotes: "Mesa e prateleira com sele\xE7\xE3o colorida de sapatos sociais, scarpins de salto e sand\xE1lias femininas.",
    placements: ["category_showcase", "department_showcase"],
    needsConfirmation: false,
    active: true,
    createdAt: "2026-12-14T14:22:52.000Z"
  },
  {
    id: "DEMO-IMG-05",
    contentType: DEMO_CONTENT_CLASSIFICATION,
    imageUrl: "/images/acervo/IMG_20261214_142333131_0f42abdd.jpg",
    department: "feminino",
    categoryId: "fem-colares",
    categoryName: "Colares",
    title: "Painel de colares e bijuterias selecionadas",
    visualNotes: "Expositor de parede com colares artesanais, p\xE9rolas, contas coloridas, medalh\xF5es e pe\xE7as statement.",
    placements: ["category_showcase", "department_showcase"],
    needsConfirmation: false,
    active: true,
    createdAt: "2026-12-14T14:23:33.000Z"
  },
  {
    id: "DEMO-IMG-06",
    contentType: DEMO_CONTENT_CLASSIFICATION,
    imageUrl: "/images/acervo/IMG_20261214_142327853_7b0c78a9.jpg",
    department: "feminino",
    categoryId: "fem-lencos",
    categoryName: "Len\xE7os",
    title: "Len\xE7os, echapes e colares na parede da boutique",
    visualNotes: "Cabideiro em madeira com len\xE7os em tons de azul combinados com correntes e colares femininos.",
    placements: ["category_showcase", "department_showcase"],
    needsConfirmation: false,
    active: true,
    createdAt: "2026-12-14T14:23:27.000Z"
  },
  {
    id: "DEMO-IMG-07",
    contentType: DEMO_CONTENT_CLASSIFICATION,
    imageUrl: "/images/acervo/IMG_20261214_142029585_HDR_6cb17824.jpg",
    department: "feminino",
    categoryId: "fem-bolsas",
    categoryName: "Bolsas",
    title: "Bustos expositores com colares, carteiras e blusas",
    visualNotes: "Exposi\xE7\xE3o com dois bustos usando colares de contas e estrela-do-mar, acompanhados de bolsas/carteiras estampadas na bancada.",
    placements: ["category_showcase", "department_showcase"],
    needsConfirmation: false,
    active: true,
    createdAt: "2026-12-14T14:20:29.000Z"
  },
  {
    id: "DEMO-IMG-08",
    contentType: DEMO_CONTENT_CLASSIFICATION,
    imageUrl: "/images/acervo/IMG_20261214_142132473_9f197dd1.jpg",
    department: "feminino",
    categoryId: "fem-aneis",
    categoryName: "An\xE9is",
    title: "Balc\xE3o de an\xE9is, bijuterias e pequenos acess\xF3rios",
    visualNotes: "Caixa organizadora com an\xE9is diversos e expositor lateral de acess\xF3rios, chaveiros e bijuterias.",
    placements: ["category_showcase", "department_showcase"],
    needsConfirmation: false,
    active: true,
    createdAt: "2026-12-14T14:21:32.000Z"
  },
  {
    id: "DEMO-IMG-09",
    contentType: DEMO_CONTENT_CLASSIFICATION,
    imageUrl: "/images/acervo/IMG_20261214_142213669_17655d09.jpg",
    department: "masculino",
    categoryId: "masc-camisas",
    categoryName: "Camisas",
    title: "Setor masculino com camisas sociais, listradas e jeans",
    visualNotes: "Arara masculina com camisas de bot\xE3o manga longa, camisa listrada em destaque e cal\xE7as dobradas.",
    placements: ["department_banner", "category_showcase", "department_showcase"],
    needsConfirmation: false,
    active: true,
    createdAt: "2026-12-14T14:22:13.000Z"
  },
  {
    id: "DEMO-IMG-10",
    contentType: DEMO_CONTENT_CLASSIFICATION,
    imageUrl: "/images/acervo/IMG_20261214_142126182_0d8a3202.jpg",
    department: "masculino",
    categoryId: "masc-polos",
    categoryName: "Polos",
    title: "Arara masculina de camisas polos, xadrez e camisetas",
    visualNotes: "Arara com camisas masculinas lisas e xadrez, polos azuis/pretas, camiseta amarela ao fundo e pilha de jeans.",
    placements: ["category_showcase", "department_showcase"],
    needsConfirmation: true,
    confirmationReason: "A arara re\xFAne polos, camisas casuais e camisetas masculinas \u2014 confirmar se deve representar Polos, Camisetas ou Camisas.",
    active: true,
    createdAt: "2026-12-14T14:21:26.000Z"
  },
  {
    id: "DEMO-IMG-11",
    contentType: DEMO_CONTENT_CLASSIFICATION,
    imageUrl: "/images/acervo/IMG_20261214_142113049_5399a6f1.jpg",
    department: "masculino",
    categoryId: "masc-tenis",
    categoryName: "T\xEAnis",
    title: "Exposi\xE7\xE3o de t\xEAnis casuais e bota em couro caramelo",
    visualNotes: "Fileira com t\xEAnis azul em lona com cadar\xE7o caramelo, t\xEAnis preto esportivo casual, slip-on escuro e bota caramelo.",
    placements: ["category_showcase", "department_showcase"],
    needsConfirmation: true,
    confirmationReason: "Cal\xE7ados com est\xE9tica unissex \u2014 confirmar se devem permanecer em Masculino / T\xEAnis ou mover para Feminino / T\xEAnis.",
    active: true,
    createdAt: "2026-12-14T14:21:13.000Z"
  },
  {
    id: "DEMO-IMG-12",
    contentType: DEMO_CONTENT_CLASSIFICATION,
    imageUrl: "/images/acervo/IMG_20261214_142005843_HDR_7ece98a6.jpg",
    department: "feminino",
    categoryId: "fem-calcas",
    categoryName: "Cal\xE7as",
    title: "Cal\xE7a pantalona coral em destaque na arara externa",
    visualNotes: "Cal\xE7a pantalona feminina em tom coral vibrante em primeiro plano, acompanhada de camisa xadrez e vestido branco em renda.",
    placements: ["category_showcase", "department_showcase"],
    needsConfirmation: true,
    confirmationReason: "A foto mostra a cal\xE7a pantalona coral em destaque junto de uma camisa e vestido \u2014 confirmar categoria principal como Cal\xE7as.",
    active: true,
    createdAt: "2026-12-14T14:20:05.000Z"
  },
  {
    id: "DEMO-IMG-13",
    contentType: DEMO_CONTENT_CLASSIFICATION,
    imageUrl: "/images/acervo/IMG_20261214_142012336_d84b4741.jpg",
    department: "feminino",
    categoryId: "fem-blusas",
    categoryName: "Blusas",
    title: "Body / mai\xF4 drapeado rosa em cabide",
    visualNotes: "Pe\xE7a feminina rosa pink com franzido central e al\xE7as finas de amarra\xE7\xE3o (modelo body/mai\xF4).",
    placements: ["category_showcase", "department_showcase"],
    needsConfirmation: true,
    confirmationReason: "Pe\xE7a tipo body/mai\xF4 n\xE3o possui categoria exclusiva (Moda Praia) \u2014 confirmar entre Blusas, Moda fitness ou Outros acess\xF3rios.",
    active: true,
    createdAt: "2026-12-14T14:20:12.000Z"
  },
  {
    id: "DEMO-IMG-14",
    contentType: DEMO_CONTENT_CLASSIFICATION,
    imageUrl: "/images/acervo/IMG_20261214_142152289_4b46f503.jpg",
    department: "feminino",
    categoryId: "fem-sandalias",
    categoryName: "Sand\xE1lias",
    title: "Corredor interno da loja com cal\xE7ados, bolsas e vestidos",
    visualNotes: "Vista geral do interior da boutique Maria Celina com araras de estampas florais de um lado e prateleiras de sand\xE1lias e bolsas do outro.",
    placements: ["department_showcase", "category_showcase"],
    needsConfirmation: true,
    confirmationReason: "Foto panor\xE2mica do corredor com vestidos, blusas e sand\xE1lias \u2014 confirmar categoria associada ou usar apenas como vitrine geral de Feminino.",
    active: true,
    createdAt: "2026-12-14T14:21:52.000Z"
  },
  {
    id: "DEMO-IMG-15",
    contentType: DEMO_CONTENT_CLASSIFICATION,
    imageUrl: "/images/galeria/calcados-exposicao-loja.jpg",
    department: "feminino",
    categoryId: "fem-sapatos",
    categoryName: "Sapatos",
    title: "Sele\xE7\xE3o de cal\xE7ados casuais e sociais na loja",
    visualNotes: "Exposi\xE7\xE3o de cal\xE7ados variados no ambiente da boutique, reunindo t\xEAnis Converse, sapatilhas Pixol\xE9, mocassins e scarpins.",
    placements: ["category_showcase", "department_showcase"],
    needsConfirmation: false,
    active: true,
    createdAt: "2026-12-18T14:30:00.000Z"
  }
];

// src/utils/departments.ts
var DEPARTMENT_GROUPS = {
  feminino: ["Roupas", "Cal\xE7ados", "Acess\xF3rios e Bijuterias"],
  masculino: ["Roupas", "Cal\xE7ados", "Acess\xF3rios"]
};
var THRIFT_CONDITIONS = [
  "Novo com etiqueta",
  "Novo sem etiqueta",
  "Seminovo",
  "Usado em \xF3timo estado",
  "Usado com sinais de uso"
];
var ALL_PRODUCT_CONDITIONS = [
  ...THRIFT_CONDITIONS,
  "Seminovo impec\xE1vel",
  "\xD3timo estado",
  "Vintage selecionado",
  "N\xE3o especificado"
];
function slugifyText(input) {
  return input.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60);
}
function buildCategoryEntries(department, prefix, groups, startOrder) {
  const result = [];
  let order = startOrder;
  for (const { group, names } of groups) {
    for (const name of names) {
      const slug = slugifyText(name);
      result.push({
        id: `${prefix}-${slug}`,
        name,
        slug,
        department,
        group,
        active: true,
        order: order++
      });
    }
  }
  return result;
}
var DEFAULT_FEMININO_CATEGORIES = buildCategoryEntries(
  "feminino",
  "fem",
  [
    {
      group: "Roupas",
      names: [
        "Blusas",
        "Camisetas",
        "Camisas",
        "Vestidos",
        "Saias",
        "Shorts",
        "Bermudas",
        "Cal\xE7as",
        "Jeans",
        "Macac\xF5es",
        "Conjuntos",
        "Casacos e jaquetas",
        "Moda fitness"
      ]
    },
    {
      group: "Cal\xE7ados",
      names: ["Sand\xE1lias", "Sapatos", "T\xEAnis", "Botas", "Rasteirinhas", "Chinelos"]
    },
    {
      group: "Acess\xF3rios e Bijuterias",
      names: [
        "Colares",
        "Pulseiras",
        "Brincos",
        "An\xE9is",
        "Bolsas",
        "Cintos",
        "Len\xE7os",
        "\xD3culos",
        "Outros acess\xF3rios"
      ]
    }
  ],
  1
);
var DEFAULT_MASCULINO_CATEGORIES = buildCategoryEntries(
  "masculino",
  "masc",
  [
    {
      group: "Roupas",
      names: [
        "Camisetas",
        "Camisas",
        "Polos",
        "Shorts",
        "Bermudas",
        "Cal\xE7as",
        "Jeans",
        "Cal\xE7as sociais",
        "Casacos e jaquetas",
        "Moletons",
        "Conjuntos",
        "Moda fitness"
      ]
    },
    {
      group: "Cal\xE7ados",
      names: ["T\xEAnis", "Sapatos", "Botas", "Sand\xE1lias", "Chinelos"]
    },
    {
      group: "Acess\xF3rios",
      names: [
        "Cintos",
        "Carteiras",
        "Bon\xE9s",
        "\xD3culos",
        "Rel\xF3gios",
        "Bolsas e mochilas",
        "Outros acess\xF3rios"
      ]
    }
  ],
  100
);
var DEFAULT_ALL_CATEGORIES = [
  ...DEFAULT_FEMININO_CATEGORIES,
  ...DEFAULT_MASCULINO_CATEGORIES
];

// server/createApp.ts
dotenv.config();
var __filename = fileURLToPath(import.meta.url);
var __dirname = path.dirname(__filename);
var CURRENT_SCHEMA_VERSION = 5;
var SESSION_SECRET = process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 16 ? process.env.SESSION_SECRET : crypto.randomBytes(32).toString("hex");
var FIXED_OWNER_WHATSAPP = "+55 11 98634-7627";
var FIXED_OWNER_WHATSAPP_DIGITS = "5511986347627";
var DEFAULT_SETTINGS = {
  storeName: "Brech\xF3 Maria Celina",
  tagline: "GARIMPO \u2022 MODA \u2022 ACHADINHOS",
  address: "Avenida Presidente Kennedy, 3196",
  neighborhood: "Santa Paula",
  cityState: "S\xE3o Caetano do Sul \u2014 SP",
  phoneDisplay: FIXED_OWNER_WHATSAPP,
  whatsappNumber: FIXED_OWNER_WHATSAPP,
  instagramUrl: "https://www.instagram.com/brecho_kennedy_3196/",
  instagramHandle: "@brecho_kennedy_3196",
  hours: "Hor\xE1rio configur\xE1vel no painel administrativo",
  aboutText: "Cada pe\xE7a tem uma hist\xF3ria. Cada garimpo pode revelar uma nova descoberta. No Brech\xF3 Maria Celina, a ideia \xE9 encontrar boas oportunidades, renovar o visual e descobrir pe\xE7as especiais sem gastar muito.",
  logoUrl: ""
};
var DEMO_PRODUCTS = INITIAL_CATALOG_PRODUCTS;
var LEGACY_GENERIC_CATEGORY_IDS = /* @__PURE__ */ new Set([
  "cat-blusas",
  "cat-camisetas",
  "cat-calcas",
  "cat-saias",
  "cat-vestidos",
  "cat-jaquetas",
  "cat-casacos",
  "cat-shorts",
  "cat-masc",
  "cat-fem",
  "cat-acess",
  "cat-outros"
]);
var LEGACY_LOGO_FILENAME = "ae660136885f99268797a043be2b01a1bddeb3dd518e70712f76effbbd82d513_45a0ad61.png";
function resolveProjectRoot() {
  const candidates = [process.cwd(), path.resolve(__dirname, "..")];
  for (const candidate of candidates) {
    if (fs.existsSync(path.resolve(candidate, "package.json")) || fs.existsSync(path.resolve(candidate, "data", "store.json")) || fs.existsSync(path.resolve(candidate, "public", "images"))) {
      return candidate;
    }
  }
  return process.cwd();
}
var PROJECT_ROOT = resolveProjectRoot();
var BUNDLED_DATA_DIR = path.resolve(PROJECT_ROOT, "data");
var BUNDLED_STORE_FILE = path.resolve(BUNDLED_DATA_DIR, "store.json");
function canWriteLocalDataDir(dir) {
  if (process.env.VERCEL === "1" || Boolean(process.env.VERCEL) || Boolean(process.env.AWS_LAMBDA_FUNCTION_NAME)) {
    return false;
  }
  try {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.accessSync(dir, fs.constants.W_OK);
    return true;
  } catch {
    return false;
  }
}
var IS_PERSISTENT_FS = canWriteLocalDataDir(BUNDLED_DATA_DIR);
var RUNTIME_DATA_DIR = IS_PERSISTENT_FS ? BUNDLED_DATA_DIR : path.resolve(os.tmpdir(), "maria-celina-data");
var RUNTIME_STORE_FILE = path.resolve(RUNTIME_DATA_DIR, "store.json");
var RUNTIME_UPLOADS_DIR = path.resolve(RUNTIME_DATA_DIR, "uploads");
function normalizeLegacyAssetPath(rawUrl) {
  if (typeof rawUrl !== "string") return "";
  const trimmed = rawUrl.trim();
  if (!trimmed) return "";
  if (trimmed === `/assets/aistudio/${LEGACY_LOGO_FILENAME}` || trimmed.endsWith(`/${LEGACY_LOGO_FILENAME}`)) {
    return "/images/logo-maria-celina.png";
  }
  if (trimmed.startsWith("/assets/aistudio/")) {
    const filename = trimmed.slice("/assets/aistudio/".length);
    return `/images/acervo/${filename}`;
  }
  return trimmed;
}
function resolveLegacyProductMapping(product) {
  const rawDept = product.department;
  const isMascName = rawDept === "masculino" || product.categoryId === "cat-masc" || /masculin/i.test(product.categoryName || "") || /\bmasculin[oa]\b/i.test(product.name || "");
  const department = rawDept === "masculino" || isMascName ? "masculino" : "feminino";
  const mapByLegacyId = {
    "cat-blusas": { dept: "feminino", targetId: "fem-blusas" },
    "cat-camisetas": { dept: department, targetId: department === "masculino" ? "masc-camisetas" : "fem-camisetas" },
    "cat-calcas": { dept: department, targetId: department === "masculino" ? "masc-calcas" : "fem-calcas" },
    "cat-saias": { dept: "feminino", targetId: "fem-saias" },
    "cat-vestidos": { dept: "feminino", targetId: "fem-vestidos" },
    "cat-jaquetas": { dept: department, targetId: department === "masculino" ? "masc-casacos-e-jaquetas" : "fem-casacos-e-jaquetas" },
    "cat-casacos": { dept: department, targetId: department === "masculino" ? "masc-casacos-e-jaquetas" : "fem-casacos-e-jaquetas" },
    "cat-shorts": { dept: department, targetId: department === "masculino" ? "masc-shorts" : "fem-shorts" },
    "cat-masc": { dept: "masculino", targetId: "masc-camisas" },
    "cat-fem": { dept: "feminino", targetId: "fem-blusas" },
    "cat-outros": { dept: department, targetId: department === "masculino" ? "masc-outros-acessorios" : "fem-outros-acessorios" }
  };
  const catId = product.categoryId || "";
  if (catId === "cat-acess") {
    const isBag = /bolsa/i.test(product.name || "");
    const targetId = department === "masculino" ? isBag ? "masc-bolsas-e-mochilas" : "masc-outros-acessorios" : isBag ? "fem-bolsas" : "fem-outros-acessorios";
    const targetCat = DEFAULT_ALL_CATEGORIES.find((c) => c.id === targetId);
    return {
      department,
      categoryId: targetId,
      categoryName: targetCat?.name ?? product.categoryName ?? "Outros acess\xF3rios"
    };
  }
  if (mapByLegacyId[catId]) {
    const mapped = mapByLegacyId[catId];
    const targetCat = DEFAULT_ALL_CATEGORIES.find((c) => c.id === mapped.targetId);
    return {
      department: mapped.dept,
      categoryId: mapped.targetId,
      categoryName: targetCat?.name ?? product.categoryName ?? "Outros acess\xF3rios"
    };
  }
  const existingCanonical = DEFAULT_ALL_CATEGORIES.find((c) => c.id === catId);
  if (existingCanonical) {
    return {
      department: rawDept ?? existingCanonical.department,
      categoryId: existingCanonical.id,
      categoryName: existingCanonical.name
    };
  }
  return {
    department,
    categoryId: catId || (department === "masculino" ? "masc-outros-acessorios" : "fem-outros-acessorios"),
    categoryName: product.categoryName || "Outros acess\xF3rios"
  };
}
function migrateStoreData(parsed) {
  const previousVersion = parsed.schemaVersion ?? 1;
  let changed = previousVersion < CURRENT_SCHEMA_VERSION;
  const mergedSettings = { ...DEFAULT_SETTINGS, ...parsed.settings ?? {} };
  if (!mergedSettings.whatsappNumber) {
    mergedSettings.whatsappNumber = FIXED_OWNER_WHATSAPP;
    changed = true;
  }
  const normalizedLogo = normalizeLegacyAssetPath(mergedSettings.logoUrl || "");
  if (normalizedLogo !== (mergedSettings.logoUrl || "")) {
    mergedSettings.logoUrl = normalizedLogo;
    changed = true;
  }
  const rawCategories = Array.isArray(parsed.categories) ? parsed.categories : [];
  const rawProducts = Array.isArray(parsed.products) ? parsed.products : [];
  const rawDemoImages = Array.isArray(parsed.demoImages) ? parsed.demoImages : null;
  const rawRequests = Array.isArray(parsed.requests) ? parsed.requests : [];
  const filteredRawProducts = rawProducts.filter((raw) => {
    const isAiLegacyDemo = Boolean(raw.isDemo) && Array.isArray(raw.images) && raw.images.some((img) => typeof img === "string" && img.startsWith("/src/assets/images/"));
    if (isAiLegacyDemo) {
      changed = true;
      return false;
    }
    return true;
  });
  const migratedProducts = filteredRawProducts.map((raw) => {
    const mapping = resolveLegacyProductMapping(raw);
    const normalizedImages = Array.isArray(raw.images) ? raw.images.map((img) => normalizeLegacyAssetPath(img)).filter(Boolean) : [];
    const imagesChanged = !Array.isArray(raw.images) || normalizedImages.length !== raw.images.length || normalizedImages.some((img, i) => img !== raw.images?.[i]);
    const needsUpdate = raw.department !== mapping.department || raw.categoryId !== mapping.categoryId || raw.categoryName !== mapping.categoryName || raw.stockQuantity === void 0 || imagesChanged;
    if (needsUpdate) {
      changed = true;
    }
    return {
      ...raw,
      department: mapping.department,
      categoryId: mapping.categoryId,
      categoryName: mapping.categoryName,
      size: raw.size ?? "",
      color: raw.color ?? "",
      images: normalizedImages,
      stockQuantity: typeof raw.stockQuantity === "number" && Number.isFinite(raw.stockQuantity) ? raw.stockQuantity : 1
    };
  });
  const categoryMap = /* @__PURE__ */ new Map();
  for (const canonical of DEFAULT_ALL_CATEGORIES) {
    const existingMatch = rawCategories.find((c) => c.id === canonical.id);
    if (existingMatch) {
      categoryMap.set(canonical.id, {
        ...canonical,
        active: typeof existingMatch.active === "boolean" ? existingMatch.active : canonical.active,
        name: existingMatch.name || canonical.name,
        slug: existingMatch.slug || canonical.slug
      });
    } else {
      categoryMap.set(canonical.id, { ...canonical });
      changed = true;
    }
  }
  for (const existing of rawCategories) {
    if (categoryMap.has(existing.id)) continue;
    const stillReferenced = migratedProducts.some((p) => p.categoryId === existing.id);
    if (LEGACY_GENERIC_CATEGORY_IDS.has(existing.id) && !stillReferenced) {
      changed = true;
      continue;
    }
    const inferredDept = existing.department === "masculino" || /masculin/i.test(existing.name) ? "masculino" : "feminino";
    const inferredGroup = existing.group && DEPARTMENT_GROUPS[inferredDept].includes(existing.group) ? existing.group : "Roupas";
    categoryMap.set(existing.id, {
      ...existing,
      department: inferredDept,
      group: inferredGroup
    });
    if (!existing.department || !existing.group) {
      changed = true;
    }
  }
  const migratedCategories = Array.from(categoryMap.values()).sort((a, b) => a.order - b.order);
  const seededDemoImages = rawDemoImages !== null ? rawDemoImages.map((img) => {
    const cat = migratedCategories.find((c) => c.id === img.categoryId);
    const normalizedImageUrl = normalizeLegacyAssetPath(img.imageUrl || "");
    if (normalizedImageUrl !== img.imageUrl) {
      changed = true;
    }
    return {
      ...img,
      imageUrl: normalizedImageUrl,
      contentType: DEMO_CONTENT_CLASSIFICATION,
      department: cat?.department ?? (img.department === "masculino" ? "masculino" : "feminino"),
      categoryName: cat?.name ?? img.categoryName ?? "Outros acess\xF3rios",
      placements: Array.isArray(img.placements) && img.placements.length > 0 ? img.placements : ["category_showcase", "department_showcase"],
      needsConfirmation: Boolean(img.needsConfirmation),
      active: typeof img.active === "boolean" ? img.active : true
    };
  }) : INITIAL_DEMO_SHOWCASE_IMAGES.map((d) => ({ ...d }));
  if (rawDemoImages === null) {
    changed = true;
  } else {
    for (const defaultDemo of INITIAL_DEMO_SHOWCASE_IMAGES) {
      if (!seededDemoImages.some((existing) => existing.id === defaultDemo.id)) {
        seededDemoImages.push({ ...defaultDemo });
        changed = true;
      }
    }
  }
  if (previousVersion < 5) {
    for (const seedProduct of INITIAL_CATALOG_PRODUCTS) {
      if (!migratedProducts.some((existing) => existing.id === seedProduct.id)) {
        migratedProducts.push({ ...seedProduct });
        changed = true;
      }
    }
  }
  const migratedRequests = rawRequests.map((req) => ({
    ...req,
    items: Array.isArray(req.items) ? req.items.map((item) => {
      const normalized = normalizeLegacyAssetPath(item.image || "");
      if (normalized !== (item.image || "")) {
        changed = true;
      }
      return { ...item, image: normalized };
    }) : []
  }));
  return {
    changed,
    data: {
      schemaVersion: CURRENT_SCHEMA_VERSION,
      adminPasswordHash: parsed.adminPasswordHash ?? null,
      settings: mergedSettings,
      categories: migratedCategories,
      products: migratedProducts,
      demoImages: seededDemoImages,
      requests: migratedRequests
    }
  };
}
function createInitialStore() {
  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    adminPasswordHash: null,
    settings: { ...DEFAULT_SETTINGS },
    categories: DEFAULT_ALL_CATEGORIES.map((c) => ({ ...c })),
    products: DEMO_PRODUCTS,
    demoImages: INITIAL_DEMO_SHOWCASE_IMAGES.map((d) => ({ ...d })),
    requests: []
  };
}
function writeStoreAtomic(targetFile, data) {
  try {
    const dir = path.dirname(targetFile);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    const tmpFile = `${targetFile}.tmp`;
    fs.writeFileSync(tmpFile, JSON.stringify(data, null, 2), "utf8");
    fs.renameSync(tmpFile, targetFile);
  } catch (err) {
    console.warn("[storage] Unable to persist store file cleanly:", err);
  }
}
function ensureStorage() {
  try {
    if (!fs.existsSync(RUNTIME_DATA_DIR)) {
      fs.mkdirSync(RUNTIME_DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(RUNTIME_UPLOADS_DIR)) {
      fs.mkdirSync(RUNTIME_UPLOADS_DIR, { recursive: true });
    }
  } catch (err) {
    console.warn("[storage] Could not prepare runtime dirs:", err);
  }
  if (!IS_PERSISTENT_FS && !fs.existsSync(RUNTIME_STORE_FILE) && fs.existsSync(BUNDLED_STORE_FILE)) {
    try {
      const bundledRaw = fs.readFileSync(BUNDLED_STORE_FILE, "utf8");
      const parsed = JSON.parse(bundledRaw);
      const { data } = migrateStoreData(parsed);
      writeStoreAtomic(RUNTIME_STORE_FILE, data);
      return data;
    } catch (err) {
      console.warn("[storage] Failed reading bundled store.json, using default archive:", err);
      return createInitialStore();
    }
  }
  if (!fs.existsSync(RUNTIME_STORE_FILE)) {
    const initial = createInitialStore();
    writeStoreAtomic(RUNTIME_STORE_FILE, initial);
    return initial;
  }
  try {
    const raw = fs.readFileSync(RUNTIME_STORE_FILE, "utf8");
    const parsed = JSON.parse(raw);
    const { data, changed } = migrateStoreData(parsed);
    if (changed) {
      writeStoreAtomic(RUNTIME_STORE_FILE, data);
    }
    return data;
  } catch (err) {
    console.warn("[storage] Failed parsing runtime store.json, restoring defaults:", err);
    return createInitialStore();
  }
}
var store = ensureStorage();
function saveStore() {
  writeStoreAtomic(RUNTIME_STORE_FILE, store);
}
function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}
function verifyPassword(password, storedHash) {
  const [salt, keyHex] = storedHash.split(":");
  if (!salt || !keyHex) return false;
  const keyBuf = Buffer.from(keyHex, "hex");
  const derivedBuf = crypto.scryptSync(password, salt, 64);
  if (keyBuf.length !== derivedBuf.length) return false;
  return crypto.timingSafeEqual(keyBuf, derivedBuf);
}
function verifyEnvPasscode(candidate, envPasscode) {
  const a = Buffer.from(candidate, "utf8");
  const b = Buffer.from(envPasscode, "utf8");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}
function signToken() {
  const payload = Buffer.from(
    JSON.stringify({
      role: "admin",
      iat: Date.now(),
      exp: Date.now() + 1e3 * 60 * 60 * 12,
      jti: crypto.randomBytes(8).toString("hex")
    })
  ).toString("base64url");
  const sig = crypto.createHmac("sha256", SESSION_SECRET).update(payload).digest("base64url");
  return `${payload}.${sig}`;
}
function verifyToken(token) {
  const parts = token.split(".");
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;
  const expectedSig = crypto.createHmac("sha256", SESSION_SECRET).update(payload).digest("base64url");
  const sigBuf = Buffer.from(sig, "utf8");
  const expectedBuf = Buffer.from(expectedSig, "utf8");
  if (sigBuf.length !== expectedBuf.length) return false;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return false;
  try {
    const decoded = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    return decoded.role === "admin" && typeof decoded.exp === "number" && decoded.exp > Date.now();
  } catch {
    return false;
  }
}
function requireAdmin(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    res.status(401).json({ error: "Autentica\xE7\xE3o administrativa necess\xE1ria." });
    return;
  }
  const token = authHeader.slice("Bearer ".length).trim();
  if (!verifyToken(token)) {
    res.status(401).json({ error: "Sess\xE3o expirada ou inv\xE1lida. Fa\xE7a login novamente." });
    return;
  }
  next();
}
var SAFE_DATA_IMAGE_REGEX = /^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/;
function isSafeImagePath(url) {
  if (typeof url !== "string") return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (SAFE_DATA_IMAGE_REGEX.test(trimmed)) {
    return trimmed.length <= 25e5;
  }
  if (trimmed.length > 1e3) return false;
  if (trimmed.startsWith("/images/") || trimmed.startsWith("/uploads/") || trimmed.startsWith("/assets/") || trimmed.startsWith("/src/assets/")) {
    return !trimmed.includes("..");
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}
function isSafeExternalUrl(url) {
  if (typeof url !== "string") return false;
  const trimmed = url.trim();
  if (!trimmed) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}
function isPrivateOrLocalHostname(hostname) {
  const lower = hostname.toLowerCase();
  if (lower === "localhost" || lower === "127.0.0.1" || lower === "::1" || lower === "0.0.0.0" || lower.endsWith(".local") || lower.endsWith(".internal")) {
    return true;
  }
  if (/^10\./.test(lower) || /^192\.168\./.test(lower) || /^169\.254\./.test(lower)) {
    return true;
  }
  const match172 = lower.match(/^172\.(\d+)\./);
  if (match172) {
    const second = Number(match172[1]);
    if (second >= 16 && second <= 31) return true;
  }
  return false;
}
var VALID_STATUSES = ["Dispon\xEDvel", "Reservado", "Vendido", "Inativo"];
var VALID_CONDITIONS = ALL_PRODUCT_CONDITIONS;
var VALID_REQUEST_STATUSES = [
  "Aguardando verifica\xE7\xE3o de estoque",
  "Produto dispon\xEDvel",
  "Produto indispon\xEDvel",
  "Necessita de alternativa",
  "Aguardando confirma\xE7\xE3o do cliente",
  "Pedido confirmado",
  "Recusado"
];
var VALID_DELIVERY_PREFERENCES = [
  "Retirada na loja",
  "Entrega a combinar",
  "A definir no atendimento"
];
var VALID_PLACEMENTS = [
  "category_showcase",
  "department_showcase",
  "department_banner"
];
function createApiApp() {
  const app = express();
  app.set("trust proxy", 1);
  app.use(express.json({ limit: "6mb" }));
  app.get("/assets/aistudio/:filename", (req, res) => {
    const rawName = path.basename(req.params.filename || "");
    if (!/^[a-zA-Z0-9_.-]+\.(png|jpg|jpeg|webp)$/i.test(rawName)) {
      res.status(404).end();
      return;
    }
    if (rawName === LEGACY_LOGO_FILENAME) {
      res.redirect(301, "/images/logo-maria-celina.png");
      return;
    }
    res.redirect(301, `/images/acervo/${rawName}`);
  });
  app.use("/uploads", (req, res) => {
    const rawName = req.path.replace(/^\/+/, "");
    if (!/^[a-zA-Z0-9_-]+\.(jpg|jpeg|png|webp)$/.test(rawName)) {
      res.status(404).end();
      return;
    }
    const resolved = path.resolve(RUNTIME_UPLOADS_DIR, rawName);
    if (!resolved.startsWith(RUNTIME_UPLOADS_DIR + path.sep) || !fs.existsSync(resolved)) {
      res.status(404).end();
      return;
    }
    res.sendFile(resolved);
  });
  app.get("/api/catalog", (_req, res) => {
    const activeCategories = [...store.categories].filter((c) => c.active).sort((a, b) => a.order - b.order);
    const visibleProducts = [...store.products].filter((p) => p.status !== "Inativo").sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    const activeDemoImages = [...store.demoImages].filter((d) => d.active).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    res.json({
      products: visibleProducts,
      categories: activeCategories,
      demoImages: activeDemoImages,
      settings: store.settings
    });
  });
  app.post("/api/requests", (req, res) => {
    const body = req.body;
    const idempotencyKey = typeof body.idempotencyKey === "string" ? body.idempotencyKey.trim().slice(0, 80) : "";
    if (idempotencyKey) {
      const existing = store.requests.find((r) => r.idempotencyKey === idempotencyKey);
      if (existing) {
        const valorExistente = existing.subtotal > 0 ? `R$ ${existing.subtotal.toFixed(2).replace(".", ",")}` : "A confirmar no atendimento";
        const existingMessage = [
          "Ol\xE1! Estou enviando uma nova solicita\xE7\xE3o de compra do Brech\xF3 Maria Celina.",
          "",
          `N\xFAmero da solicita\xE7\xE3o: ${existing.protocol}`,
          `Cliente: ${existing.customerName}`,
          `Produtos selecionados: ${existing.totalQuantity}`,
          `Valor estimado: ${valorExistente}`,
          "",
          "Estou encaminhando o documento PDF com as fotos, descri\xE7\xF5es e observa\xE7\xF5es do meu pedido.",
          "",
          "Aguardo a confirma\xE7\xE3o da disponibilidade das pe\xE7as."
        ].join("\n");
        res.status(200).json({
          request: existing,
          id: existing.id,
          protocol: existing.protocol,
          whatsappMessage: existingMessage,
          whatsappUrl: `https://wa.me/${FIXED_OWNER_WHATSAPP_DIGITS}?text=${encodeURIComponent(existingMessage)}`,
          duplicatePrevented: true
        });
        return;
      }
    }
    const customerName = typeof body.customerName === "string" ? body.customerName.trim().slice(0, 120) : "";
    const customerWhatsapp = typeof body.customerWhatsapp === "string" ? body.customerWhatsapp.replace(/[^\d+\s()-]/g, "").trim().slice(0, 30) : "";
    const customerCityNeighborhood = typeof body.customerCityNeighborhood === "string" ? body.customerCityNeighborhood.trim().slice(0, 140) : "";
    const deliveryPreference = VALID_DELIVERY_PREFERENCES.includes(
      body.deliveryPreference
    ) ? body.deliveryPreference : "A definir no atendimento";
    const notes = typeof body.notes === "string" ? body.notes.trim().slice(0, 2e3) : "";
    const questions = typeof body.questions === "string" ? body.questions.trim().slice(0, 1500) : "";
    const lgpdAccepted = body.lgpdAccepted === true;
    const normalizedEntries = [];
    if (Array.isArray(body.items)) {
      const seen = /* @__PURE__ */ new Set();
      for (const rawItem of body.items) {
        if (rawItem && typeof rawItem === "object" && typeof rawItem.productId === "string") {
          const pid = rawItem.productId.trim();
          if (!pid || seen.has(pid)) continue;
          seen.add(pid);
          const qtyRaw = Number(rawItem.quantity);
          const qty = Number.isFinite(qtyRaw) ? Math.min(Math.max(Math.round(qtyRaw), 1), 20) : 1;
          normalizedEntries.push({ productId: pid, quantity: qty });
        }
      }
    } else if (Array.isArray(body.itemIds)) {
      const uniqueIds = Array.from(
        new Set(body.itemIds.filter((id) => typeof id === "string"))
      );
      for (const id of uniqueIds) {
        normalizedEntries.push({ productId: id, quantity: 1 });
      }
    }
    if (customerName.length < 2) {
      res.status(400).json({ error: "Informe seu nome completo para enviar a solicita\xE7\xE3o." });
      return;
    }
    if (customerWhatsapp.replace(/\D/g, "").length < 8) {
      res.status(400).json({ error: "Informe um telefone/WhatsApp v\xE1lido para retorno da loja." });
      return;
    }
    if (customerCityNeighborhood.length < 2) {
      res.status(400).json({ error: "Informe sua cidade e bairro." });
      return;
    }
    if (!lgpdAccepted) {
      res.status(400).json({ error: "\xC9 necess\xE1rio concordar com a Pol\xEDtica de Privacidade." });
      return;
    }
    if (normalizedEntries.length === 0 || normalizedEntries.length > 30) {
      res.status(400).json({ error: "Selecione ao menos 1 pe\xE7a para solicitar compra." });
      return;
    }
    const requestItems = [];
    const missingNames = [];
    for (const entry of normalizedEntries) {
      const found = store.products.find((p) => p.id === entry.productId);
      if (!found || found.status === "Inativo") {
        missingNames.push(entry.productId);
        continue;
      }
      const unitPrice = typeof found.promoPrice === "number" && found.promoPrice > 0 ? found.promoPrice : found.price;
      requestItems.push({
        productId: found.id,
        name: found.name,
        description: found.description,
        department: found.department,
        size: found.size,
        condition: found.condition,
        quantity: entry.quantity,
        price: unitPrice,
        image: found.images[0] ?? "",
        isDemo: found.isDemo,
        stockStatusAtRequest: found.status
      });
    }
    if (missingNames.length > 0) {
      res.status(409).json({
        error: `Algumas pe\xE7as n\xE3o est\xE3o mais no cat\xE1logo (${missingNames.join(", ")}). Atualize sua sacola.`
      });
      return;
    }
    const hasUnavailableAtRequest = requestItems.some(
      (item) => item.stockStatusAtRequest !== "Dispon\xEDvel"
    );
    const totalQuantity = requestItems.reduce((acc, item) => acc + item.quantity, 0);
    const subtotal = requestItems.reduce((acc, item) => acc + item.price * item.quantity, 0);
    const now = (/* @__PURE__ */ new Date()).toISOString();
    let protocol = `BMC-${Math.floor(1e5 + Math.random() * 9e5)}`;
    while (store.requests.some((r) => r.protocol === protocol)) {
      protocol = `BMC-${Math.floor(1e5 + Math.random() * 9e5)}`;
    }
    const initialStatus = hasUnavailableAtRequest ? "Necessita de alternativa" : "Aguardando verifica\xE7\xE3o de estoque";
    const newRequest = {
      id: crypto.randomUUID(),
      protocol,
      idempotencyKey: idempotencyKey || void 0,
      customerName,
      customerWhatsapp,
      customerCityNeighborhood,
      deliveryPreference,
      notes,
      questions,
      items: requestItems,
      totalQuantity,
      subtotal,
      status: initialStatus,
      stockNote: hasUnavailableAtRequest ? "Uma ou mais pe\xE7as j\xE1 constavam como reservadas/vendidas no momento do pedido." : "",
      suggestedProductIds: [],
      adminNotes: "",
      createdAt: now,
      updatedAt: now
    };
    store.requests.unshift(newRequest);
    saveStore();
    const valorEstimado = subtotal > 0 ? `R$ ${subtotal.toFixed(2).replace(".", ",")}` : "A confirmar no atendimento";
    const whatsappMessage = [
      "Ol\xE1! Estou enviando uma nova solicita\xE7\xE3o de compra do Brech\xF3 Maria Celina.",
      "",
      `N\xFAmero da solicita\xE7\xE3o: ${protocol}`,
      `Cliente: ${customerName}`,
      `Produtos selecionados: ${totalQuantity}`,
      `Valor estimado: ${valorEstimado}`,
      "",
      "Estou encaminhando o documento PDF com as fotos, descri\xE7\xF5es e observa\xE7\xF5es do meu pedido.",
      "",
      "Aguardo a confirma\xE7\xE3o da disponibilidade das pe\xE7as."
    ].join("\n");
    const whatsappUrl = `https://wa.me/${FIXED_OWNER_WHATSAPP_DIGITS}?text=${encodeURIComponent(whatsappMessage)}`;
    res.status(201).json({
      request: newRequest,
      id: newRequest.id,
      protocol: newRequest.protocol,
      whatsappMessage,
      whatsappUrl
    });
  });
  app.get("/api/admin/auth-status", (_req, res) => {
    const envPasscode = process.env.ADMIN_PASSCODE?.trim() ?? "";
    if (envPasscode.length > 0) {
      res.json({ mode: "env" });
      return;
    }
    if (store.adminPasswordHash) {
      res.json({ mode: "claimed" });
      return;
    }
    res.json({ mode: "unclaimed" });
  });
  app.post("/api/admin/setup", (req, res) => {
    const envPasscode = process.env.ADMIN_PASSCODE?.trim() ?? "";
    if (envPasscode.length > 0 || store.adminPasswordHash) {
      res.status(409).json({ error: "A senha administrativa j\xE1 foi configurada." });
      return;
    }
    const password = typeof req.body?.password === "string" ? req.body.password.trim() : "";
    if (password.length < 6 || password.length > 100) {
      res.status(400).json({ error: "Defina uma senha com pelo menos 6 caracteres." });
      return;
    }
    store.adminPasswordHash = hashPassword(password);
    saveStore();
    res.json({ token: signToken() });
  });
  app.post("/api/admin/login", (req, res) => {
    const password = typeof req.body?.password === "string" ? req.body.password.trim() : "";
    if (!password) {
      res.status(400).json({ error: "Informe a senha de acesso." });
      return;
    }
    const envPasscode = process.env.ADMIN_PASSCODE?.trim() ?? "";
    let valid = false;
    if (envPasscode.length > 0) {
      valid = verifyEnvPasscode(password, envPasscode);
    } else if (store.adminPasswordHash) {
      valid = verifyPassword(password, store.adminPasswordHash);
    } else {
      res.status(409).json({ error: "Configure a senha de primeiro acesso antes de entrar." });
      return;
    }
    if (!valid) {
      res.status(401).json({ error: "Senha incorreta." });
      return;
    }
    res.json({ token: signToken() });
  });
  app.get("/api/admin/state", requireAdmin, (_req, res) => {
    res.json({
      products: [...store.products].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      ),
      categories: [...store.categories].sort((a, b) => a.order - b.order),
      demoImages: [...store.demoImages].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      ),
      requests: store.requests,
      settings: store.settings
    });
  });
  app.post("/api/admin/upload", requireAdmin, async (req, res) => {
    const dataUrl = typeof req.body?.dataUrl === "string" ? req.body.dataUrl.trim() : "";
    const match = dataUrl.match(/^data:image\/(jpeg|jpg|png|webp);base64,([A-Za-z0-9+/=]+)$/);
    if (!match) {
      res.status(400).json({ error: "Formato inv\xE1lido. Envie JPG, PNG ou WEBP." });
      return;
    }
    const ext = match[1] === "jpeg" ? "jpg" : match[1];
    const mimeType = ext === "png" ? "image/png" : ext === "webp" ? "image/webp" : "image/jpeg";
    const buffer = Buffer.from(match[2], "base64");
    if (buffer.length > 3 * 1024 * 1024) {
      res.status(400).json({ error: "Imagem muito grande. Limite m\xE1ximo de 3 MB." });
      return;
    }
    const filename = `peca-${crypto.randomUUID()}.${ext}`;
    const blobToken = process.env.BLOB_READ_WRITE_TOKEN?.trim();
    if (blobToken) {
      try {
        const blobRes = await fetch(`https://blob.vercel-storage.com/${filename}`, {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${blobToken}`,
            "x-api-version": "7",
            "content-type": mimeType,
            "x-access": "public"
          },
          body: buffer
        });
        if (blobRes.ok) {
          const blobData = await blobRes.json();
          if (blobData.url && isSafeExternalUrl(blobData.url)) {
            res.status(201).json({ url: blobData.url, storage: "vercel-blob" });
            return;
          }
        }
      } catch (err) {
        console.warn("[upload] Vercel Blob fallback triggered:", err);
      }
    }
    if (IS_PERSISTENT_FS) {
      try {
        if (!fs.existsSync(RUNTIME_UPLOADS_DIR)) {
          fs.mkdirSync(RUNTIME_UPLOADS_DIR, { recursive: true });
        }
        const targetPath = path.resolve(RUNTIME_UPLOADS_DIR, filename);
        if (!targetPath.startsWith(RUNTIME_UPLOADS_DIR + path.sep)) {
          res.status(400).json({ error: "Caminho inv\xE1lido." });
          return;
        }
        fs.writeFileSync(targetPath, buffer);
        res.status(201).json({ url: `/uploads/${filename}`, storage: "local-disk" });
        return;
      } catch (err) {
        console.warn("[upload] Local disk write failed, returning inline dataUrl:", err);
      }
    }
    res.status(201).json({ url: dataUrl, storage: "inline-data-url" });
  });
  app.post("/api/admin/products", requireAdmin, (req, res) => {
    const body = req.body;
    const name = typeof body.name === "string" ? body.name.trim().slice(0, 120) : "";
    const description = typeof body.description === "string" ? body.description.trim().slice(0, 1200) : "";
    const categoryId = typeof body.categoryId === "string" ? body.categoryId.trim() : "";
    const category = store.categories.find((c) => c.id === categoryId);
    const department = body.department === "masculino" || body.department === "feminino" ? body.department : category?.department ?? "feminino";
    const subcategory = typeof body.subcategory === "string" ? body.subcategory.trim().slice(0, 60) : "";
    const brand = typeof body.brand === "string" ? body.brand.trim().slice(0, 60) : "";
    const priceRaw = body.price !== void 0 && body.price !== null && String(body.price).trim() !== "" ? Number(body.price) : 0;
    const price = priceRaw;
    const promoPriceRaw = body.promoPrice !== void 0 && body.promoPrice !== null && String(body.promoPrice) !== "" ? Number(body.promoPrice) : null;
    const size = typeof body.size === "string" ? body.size.trim().slice(0, 24) : "";
    const color = typeof body.color === "string" ? body.color.trim().slice(0, 40) : "";
    const condition = VALID_CONDITIONS.includes(body.condition) ? body.condition : "N\xE3o especificado";
    const stockQtyRaw = body.stockQuantity !== void 0 && body.stockQuantity !== null && String(body.stockQuantity) !== "" ? Number(body.stockQuantity) : 1;
    const stockQuantity = Number.isFinite(stockQtyRaw) ? Math.max(0, Math.min(999, Math.round(stockQtyRaw))) : 1;
    const status = VALID_STATUSES.includes(body.status) ? body.status : "Dispon\xEDvel";
    const images = Array.isArray(body.images) ? body.images.filter(isSafeImagePath).slice(0, 8) : [];
    if (name.length < 2) {
      res.status(400).json({ error: "Informe o nome da pe\xE7a." });
      return;
    }
    if (!category) {
      res.status(400).json({ error: "Selecione uma categoria v\xE1lida." });
      return;
    }
    if (category.department !== department) {
      res.status(400).json({ error: "A categoria selecionada n\xE3o pertence ao departamento escolhido." });
      return;
    }
    if (!Number.isFinite(price) || price < 0 || price > 1e5) {
      res.status(400).json({ error: "Informe um pre\xE7o v\xE1lido maior ou igual a zero." });
      return;
    }
    if (promoPriceRaw !== null && (!Number.isFinite(promoPriceRaw) || promoPriceRaw <= 0 || price <= 0 || promoPriceRaw >= price)) {
      res.status(400).json({ error: "O pre\xE7o promocional deve ser maior que zero e menor que o pre\xE7o original." });
      return;
    }
    const existingRealCount = store.products.filter((p) => !p.isDemo).length;
    let id = `BMC-${String(existingRealCount + 1).padStart(3, "0")}`;
    while (store.products.some((p) => p.id === id)) {
      id = `BMC-${crypto.randomBytes(2).toString("hex").toUpperCase()}`;
    }
    const newProduct = {
      id,
      name,
      description,
      department,
      categoryId: category.id,
      categoryName: category.name,
      ...subcategory ? { subcategory } : {},
      ...brand ? { brand } : {},
      price,
      promoPrice: promoPriceRaw,
      size,
      color,
      condition,
      stockQuantity,
      images,
      createdAt: (/* @__PURE__ */ new Date()).toISOString(),
      status,
      isFeaturedOffer: Boolean(body.isFeaturedOffer) || promoPriceRaw !== null,
      isDemo: Boolean(body.isDemo)
    };
    store.products.unshift(newProduct);
    saveStore();
    res.status(201).json(newProduct);
  });
  app.patch("/api/admin/products/:id", requireAdmin, (req, res) => {
    const product = store.products.find((p) => p.id === req.params.id);
    if (!product) {
      res.status(404).json({ error: "Pe\xE7a n\xE3o encontrada." });
      return;
    }
    const body = req.body;
    if (typeof body.name === "string") {
      const trimmed = body.name.trim().slice(0, 120);
      if (trimmed.length < 2) {
        res.status(400).json({ error: "Nome da pe\xE7a inv\xE1lido." });
        return;
      }
      product.name = trimmed;
    }
    if (typeof body.description === "string") {
      product.description = body.description.trim().slice(0, 1200);
    }
    if (body.department === "feminino" || body.department === "masculino") {
      product.department = body.department;
    }
    if (typeof body.categoryId === "string") {
      const cat = store.categories.find((c) => c.id === body.categoryId);
      if (!cat) {
        res.status(400).json({ error: "Categoria inv\xE1lida." });
        return;
      }
      product.categoryId = cat.id;
      product.categoryName = cat.name;
      product.department = cat.department;
    }
    if (typeof body.subcategory === "string") {
      const val = body.subcategory.trim().slice(0, 60);
      if (val) {
        product.subcategory = val;
      } else {
        delete product.subcategory;
      }
    }
    if (typeof body.brand === "string") {
      const val = body.brand.trim().slice(0, 60);
      if (val) {
        product.brand = val;
      } else {
        delete product.brand;
      }
    }
    if (body.price !== void 0) {
      const price = String(body.price).trim() === "" ? 0 : Number(body.price);
      if (!Number.isFinite(price) || price < 0 || price > 1e5) {
        res.status(400).json({ error: "Pre\xE7o inv\xE1lido." });
        return;
      }
      product.price = price;
      if (price <= 0) {
        product.promoPrice = null;
      }
    }
    if (body.promoPrice !== void 0) {
      if (body.promoPrice === null || String(body.promoPrice) === "") {
        product.promoPrice = null;
      } else {
        const promo = Number(body.promoPrice);
        if (!Number.isFinite(promo) || promo <= 0 || product.price <= 0 || promo >= product.price) {
          res.status(400).json({ error: "Pre\xE7o promocional deve ser menor que o pre\xE7o original." });
          return;
        }
        product.promoPrice = promo;
      }
    }
    if (typeof body.size === "string") {
      product.size = body.size.trim().slice(0, 24);
    }
    if (typeof body.color === "string") {
      product.color = body.color.trim().slice(0, 40);
    }
    if (body.condition && VALID_CONDITIONS.includes(body.condition)) {
      product.condition = body.condition;
    }
    if (body.stockQuantity !== void 0) {
      const qty = Number(body.stockQuantity);
      if (Number.isFinite(qty) && qty >= 0 && qty <= 999) {
        product.stockQuantity = Math.round(qty);
      }
    }
    if (body.status && VALID_STATUSES.includes(body.status)) {
      product.status = body.status;
    }
    if (Array.isArray(body.images)) {
      product.images = body.images.filter(isSafeImagePath).slice(0, 8);
    }
    if (typeof body.isFeaturedOffer === "boolean") {
      product.isFeaturedOffer = body.isFeaturedOffer;
    }
    if (typeof body.isDemo === "boolean") {
      product.isDemo = body.isDemo;
    }
    saveStore();
    res.json(product);
  });
  app.delete("/api/admin/products/:id", requireAdmin, (req, res) => {
    const idx = store.products.findIndex((p) => p.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: "Pe\xE7a n\xE3o encontrada." });
      return;
    }
    store.products.splice(idx, 1);
    saveStore();
    res.json({ ok: true });
  });
  app.post("/api/admin/demo/clear", requireAdmin, (_req, res) => {
    store.products = store.products.filter((p) => !p.isDemo);
    saveStore();
    res.json({ ok: true });
  });
  app.post("/api/admin/categories", requireAdmin, (req, res) => {
    const name = typeof req.body?.name === "string" ? req.body.name.trim().slice(0, 50) : "";
    const department = req.body?.department === "masculino" ? "masculino" : "feminino";
    const allowedGroups = DEPARTMENT_GROUPS[department];
    const group = allowedGroups.includes(req.body?.group) ? req.body.group : "Roupas";
    if (name.length < 2) {
      res.status(400).json({ error: "Informe um nome de categoria v\xE1lido." });
      return;
    }
    const slug = slugifyText(name);
    if (!slug || store.categories.some((c) => c.department === department && c.slug === slug)) {
      res.status(409).json({ error: "J\xE1 existe uma categoria com esse nome neste departamento." });
      return;
    }
    const prefix = department === "masculino" ? "masc" : "fem";
    const newCat = {
      id: `${prefix}-${slug}-${crypto.randomBytes(2).toString("hex")}`,
      name,
      slug,
      department,
      group,
      active: true,
      order: store.categories.length + 1
    };
    store.categories.push(newCat);
    saveStore();
    res.status(201).json(newCat);
  });
  app.patch("/api/admin/categories/:id", requireAdmin, (req, res) => {
    const cat = store.categories.find((c) => c.id === req.params.id);
    if (!cat) {
      res.status(404).json({ error: "Categoria n\xE3o encontrada." });
      return;
    }
    if (typeof req.body?.name === "string") {
      const name = req.body.name.trim().slice(0, 50);
      if (name.length < 2) {
        res.status(400).json({ error: "Nome de categoria inv\xE1lido." });
        return;
      }
      const slug = slugifyText(name);
      if (store.categories.some(
        (c) => c.id !== cat.id && c.department === cat.department && c.slug === slug
      )) {
        res.status(409).json({
          error: "J\xE1 existe outra categoria com esse nome neste departamento."
        });
        return;
      }
      cat.name = name;
      cat.slug = slug;
      for (const demo of store.demoImages) {
        if (demo.categoryId === cat.id) {
          demo.categoryName = name;
        }
      }
    }
    if (typeof req.body?.group === "string" && DEPARTMENT_GROUPS[cat.department].includes(req.body.group)) {
      cat.group = req.body.group;
    }
    if (typeof req.body?.active === "boolean") {
      cat.active = req.body.active;
    }
    saveStore();
    res.json(cat);
  });
  app.delete("/api/admin/categories/:id", requireAdmin, (req, res) => {
    const idx = store.categories.findIndex((c) => c.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: "Categoria n\xE3o encontrada." });
      return;
    }
    const inUse = store.products.some((p) => p.categoryId === req.params.id) || store.demoImages.some((d) => d.categoryId === req.params.id);
    if (inUse) {
      res.status(409).json({
        error: "Existem pe\xE7as ou imagens demonstrativas vinculadas a esta categoria. Desative-a ou altere os v\xEDnculos antes de excluir."
      });
      return;
    }
    store.categories.splice(idx, 1);
    saveStore();
    res.json({ ok: true });
  });
  app.post("/api/admin/demo-images/analyze", requireAdmin, async (req, res) => {
    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey) {
      res.status(503).json({
        error: "An\xE1lise autom\xE1tica por IA indispon\xEDvel no momento (GEMINI_API_KEY n\xE3o configurada). Selecione departamento e categoria manualmente."
      });
      return;
    }
    const imageUrl = typeof req.body?.imageUrl === "string" ? req.body.imageUrl.trim() : "";
    const dataUrl = typeof req.body?.dataUrl === "string" ? req.body.dataUrl.trim() : "";
    let mimeType = "image/jpeg";
    let base64Data = "";
    const inlineSource = dataUrl || (imageUrl.startsWith("data:image/") ? imageUrl : "");
    if (inlineSource) {
      const m = inlineSource.match(/^data:(image\/(?:jpeg|jpg|png|webp));base64,([A-Za-z0-9+/=]+)$/);
      if (!m) {
        res.status(400).json({ error: "Imagem inv\xE1lida para an\xE1lise." });
        return;
      }
      mimeType = m[1] === "image/jpg" ? "image/jpeg" : m[1];
      base64Data = m[2];
    } else if (imageUrl.startsWith("/uploads/") || imageUrl.startsWith("/images/")) {
      const safeRel = imageUrl.replace(/^\/+/, "");
      let localPath = "";
      let allowedRoot = "";
      if (imageUrl.startsWith("/uploads/")) {
        allowedRoot = RUNTIME_UPLOADS_DIR;
        localPath = path.resolve(RUNTIME_UPLOADS_DIR, safeRel.replace(/^uploads\//, ""));
      } else {
        const publicImagesRoot = path.resolve(PROJECT_ROOT, "public", "images");
        const distImagesRoot = path.resolve(PROJECT_ROOT, "dist", "images");
        const candidatePublic = path.resolve(PROJECT_ROOT, "public", safeRel);
        const candidateDist = path.resolve(PROJECT_ROOT, "dist", safeRel);
        if (candidatePublic.startsWith(publicImagesRoot + path.sep) && fs.existsSync(candidatePublic)) {
          allowedRoot = publicImagesRoot;
          localPath = candidatePublic;
        } else {
          allowedRoot = distImagesRoot;
          localPath = candidateDist;
        }
      }
      if (!localPath.startsWith(allowedRoot + path.sep) || !fs.existsSync(localPath)) {
        res.status(404).json({ error: "Arquivo de imagem n\xE3o encontrado para an\xE1lise." });
        return;
      }
      const ext = path.extname(localPath).toLowerCase();
      mimeType = ext === ".png" ? "image/png" : ext === ".webp" ? "image/webp" : "image/jpeg";
      base64Data = fs.readFileSync(localPath).toString("base64");
    } else if (imageUrl.startsWith("https://")) {
      try {
        const parsed = new URL(imageUrl);
        if (isPrivateOrLocalHostname(parsed.hostname)) {
          res.status(400).json({ error: "Host de imagem n\xE3o permitido para an\xE1lise." });
          return;
        }
        const imgRes = await fetch(parsed.toString());
        if (!imgRes.ok) {
          res.status(404).json({ error: "N\xE3o foi poss\xEDvel carregar a imagem remota para an\xE1lise." });
          return;
        }
        const contentType = imgRes.headers.get("content-type") || "image/jpeg";
        if (!contentType.startsWith("image/")) {
          res.status(400).json({ error: "O recurso informado n\xE3o \xE9 uma imagem v\xE1lida." });
          return;
        }
        const arrBuf = await imgRes.arrayBuffer();
        if (arrBuf.byteLength > 4 * 1024 * 1024) {
          res.status(400).json({ error: "Imagem remota excede o limite de an\xE1lise." });
          return;
        }
        mimeType = contentType.split(";")[0].trim();
        base64Data = Buffer.from(arrBuf).toString("base64");
      } catch {
        res.status(400).json({ error: "URL de imagem inv\xE1lida para an\xE1lise." });
        return;
      }
    } else {
      res.status(400).json({ error: "Envie uma imagem ou caminho local v\xE1lido para analisar." });
      return;
    }
    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build"
          }
        }
      });
      const categoryList = store.categories.map((c) => `- id: "${c.id}" | departamento: "${c.department}" | categoria: "${c.name}" (${c.group})`).join("\n");
      const prompt = [
        "Voc\xEA est\xE1 analisando uma fotografia real tirada dentro do Brech\xF3 Maria Celina para classific\xE1-la EXCLUSIVAMENTE como imagem demonstrativa visual de categoria (n\xE3o \xE9 um produto com pre\xE7o).",
        'Observe atentamente o que aparece na foto e escolha o departamento ("feminino" ou "masculino") e o categoryId exato da lista abaixo.',
        "Se a imagem for unissex, mostrar v\xE1rias categorias misturadas ou n\xE3o permitir definir departamento/categoria com alta seguran\xE7a, defina needsConfirmation como true e explique brevemente em confirmationReason.",
        "Categorias dispon\xEDveis:",
        categoryList
      ].join("\n\n");
      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: {
          parts: [
            { inlineData: { mimeType, data: base64Data } },
            { text: prompt }
          ]
        },
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              department: { type: Type.STRING },
              categoryId: { type: Type.STRING },
              title: { type: Type.STRING },
              visualNotes: { type: Type.STRING },
              needsConfirmation: { type: Type.BOOLEAN },
              confirmationReason: { type: Type.STRING }
            }
          }
        }
      });
      const parsed = JSON.parse((response.text ?? "{}").trim());
      const matchedCat = store.categories.find((c) => c.id === parsed.categoryId) ?? store.categories.find(
        (c) => c.department === (parsed.department === "masculino" ? "masculino" : "feminino")
      ) ?? store.categories[0];
      res.json({
        department: matchedCat.department,
        categoryId: matchedCat.id,
        categoryName: matchedCat.name,
        title: (parsed.title || `Refer\xEAncia visual \u2014 ${matchedCat.name}`).slice(0, 120),
        visualNotes: (parsed.visualNotes || "").slice(0, 400),
        needsConfirmation: Boolean(parsed.needsConfirmation),
        confirmationReason: (parsed.confirmationReason || "").slice(0, 280)
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Erro desconhecido";
      res.status(502).json({
        error: `Falha na an\xE1lise autom\xE1tica com IA (${message}). Voc\xEA pode classificar manualmente abaixo.`
      });
    }
  });
  app.post("/api/admin/demo-images", requireAdmin, (req, res) => {
    const body = req.body;
    const imageUrl = typeof body.imageUrl === "string" ? body.imageUrl.trim() : "";
    if (!isSafeImagePath(imageUrl)) {
      res.status(400).json({ error: "Informe uma fotografia v\xE1lida para o acervo demonstrativo." });
      return;
    }
    const categoryId = typeof body.categoryId === "string" ? body.categoryId.trim() : "";
    const category = store.categories.find((c) => c.id === categoryId);
    if (!category) {
      res.status(400).json({ error: "Selecione uma categoria v\xE1lida." });
      return;
    }
    const department = body.department === "masculino" || body.department === "feminino" ? body.department : category.department;
    if (category.department !== department) {
      res.status(400).json({ error: "A categoria selecionada n\xE3o pertence ao departamento escolhido." });
      return;
    }
    const placements = Array.isArray(body.placements) ? body.placements.filter((p) => VALID_PLACEMENTS.includes(p)) : [];
    const title = typeof body.title === "string" && body.title.trim().length >= 2 ? body.title.trim().slice(0, 120) : `Refer\xEAncia visual \u2014 ${category.name}`;
    const visualNotes = typeof body.visualNotes === "string" ? body.visualNotes.trim().slice(0, 500) : "";
    let id = `DEMO-IMG-${String(store.demoImages.length + 1).padStart(2, "0")}`;
    while (store.demoImages.some((d) => d.id === id)) {
      id = `DEMO-IMG-${crypto.randomBytes(2).toString("hex").toUpperCase()}`;
    }
    const newDemo = {
      id,
      contentType: DEMO_CONTENT_CLASSIFICATION,
      imageUrl,
      department,
      categoryId: category.id,
      categoryName: category.name,
      title,
      visualNotes,
      placements: placements.length > 0 ? placements : ["category_showcase", "department_showcase"],
      needsConfirmation: Boolean(body.needsConfirmation),
      ...typeof body.confirmationReason === "string" && body.confirmationReason.trim() ? { confirmationReason: body.confirmationReason.trim().slice(0, 300) } : {},
      active: body.active !== void 0 ? Boolean(body.active) : true,
      createdAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    store.demoImages.unshift(newDemo);
    saveStore();
    res.status(201).json(newDemo);
  });
  app.patch("/api/admin/demo-images/:id", requireAdmin, (req, res) => {
    const item = store.demoImages.find((d) => d.id === req.params.id);
    if (!item) {
      res.status(404).json({ error: "Imagem demonstrativa n\xE3o encontrada." });
      return;
    }
    const body = req.body;
    if (typeof body.imageUrl === "string" && body.imageUrl.trim()) {
      if (!isSafeImagePath(body.imageUrl)) {
        res.status(400).json({ error: "Caminho de imagem inv\xE1lido." });
        return;
      }
      item.imageUrl = body.imageUrl.trim();
    }
    if (typeof body.categoryId === "string") {
      const cat = store.categories.find((c) => c.id === body.categoryId);
      if (!cat) {
        res.status(400).json({ error: "Categoria inv\xE1lida." });
        return;
      }
      item.categoryId = cat.id;
      item.categoryName = cat.name;
      item.department = cat.department;
    } else if (body.department === "feminino" || body.department === "masculino") {
      item.department = body.department;
    }
    if (typeof body.title === "string" && body.title.trim().length >= 2) {
      item.title = body.title.trim().slice(0, 120);
    }
    if (typeof body.visualNotes === "string") {
      item.visualNotes = body.visualNotes.trim().slice(0, 500);
    }
    if (Array.isArray(body.placements)) {
      const nextPlacements = body.placements.filter(
        (p) => VALID_PLACEMENTS.includes(p)
      );
      if (nextPlacements.length > 0) {
        item.placements = nextPlacements;
      }
    }
    if (typeof body.needsConfirmation === "boolean") {
      item.needsConfirmation = body.needsConfirmation;
      if (!body.needsConfirmation) {
        delete item.confirmationReason;
      }
    }
    if (typeof body.confirmationReason === "string" && item.needsConfirmation) {
      item.confirmationReason = body.confirmationReason.trim().slice(0, 300);
    }
    if (typeof body.active === "boolean") {
      item.active = body.active;
    }
    item.contentType = DEMO_CONTENT_CLASSIFICATION;
    saveStore();
    res.json(item);
  });
  app.delete("/api/admin/demo-images/:id", requireAdmin, (req, res) => {
    const idx = store.demoImages.findIndex((d) => d.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: "Imagem demonstrativa n\xE3o encontrada." });
      return;
    }
    store.demoImages.splice(idx, 1);
    saveStore();
    res.json({ ok: true });
  });
  app.patch("/api/admin/requests/:id", requireAdmin, (req, res) => {
    const requestRecord = store.requests.find((r) => r.id === req.params.id);
    if (!requestRecord) {
      res.status(404).json({ error: "Solicita\xE7\xE3o n\xE3o encontrada." });
      return;
    }
    const body = req.body;
    if (body.status && VALID_REQUEST_STATUSES.includes(body.status)) {
      requestRecord.status = body.status;
    }
    if (typeof body.adminNotes === "string") {
      requestRecord.adminNotes = body.adminNotes.trim().slice(0, 1200);
    }
    if (typeof body.stockNote === "string") {
      requestRecord.stockNote = body.stockNote.trim().slice(0, 600);
    }
    if (Array.isArray(body.suggestedProductIds)) {
      const validIds = Array.from(
        new Set(
          body.suggestedProductIds.filter(
            (id) => typeof id === "string" && store.products.some((p) => p.id === id)
          )
        )
      ).slice(0, 8);
      requestRecord.suggestedProductIds = validIds;
    }
    if (body.syncProductStatus && VALID_STATUSES.includes(body.syncProductStatus)) {
      for (const item of requestRecord.items) {
        const prod = store.products.find((p) => p.id === item.productId);
        if (prod) {
          prod.status = body.syncProductStatus;
        }
      }
    }
    requestRecord.updatedAt = (/* @__PURE__ */ new Date()).toISOString();
    saveStore();
    res.json(requestRecord);
  });
  app.patch("/api/admin/settings", requireAdmin, (req, res) => {
    const body = req.body;
    if (typeof body.storeName === "string" && body.storeName.trim()) {
      store.settings.storeName = body.storeName.trim().slice(0, 80);
    }
    if (typeof body.tagline === "string") {
      store.settings.tagline = body.tagline.trim().slice(0, 100);
    }
    if (typeof body.address === "string" && body.address.trim()) {
      store.settings.address = body.address.trim().slice(0, 140);
    }
    if (typeof body.neighborhood === "string") {
      store.settings.neighborhood = body.neighborhood.trim().slice(0, 80);
    }
    if (typeof body.cityState === "string") {
      store.settings.cityState = body.cityState.trim().slice(0, 80);
    }
    if (typeof body.phoneDisplay === "string") {
      store.settings.phoneDisplay = body.phoneDisplay.trim().slice(0, 40);
    }
    if (typeof body.whatsappNumber === "string") {
      store.settings.whatsappNumber = body.whatsappNumber.replace(/[^\d+\s()-]/g, "").trim().slice(0, 30);
    }
    if (typeof body.instagramUrl === "string") {
      if (!isSafeExternalUrl(body.instagramUrl)) {
        res.status(400).json({ error: "URL do Instagram inv\xE1lida." });
        return;
      }
      store.settings.instagramUrl = body.instagramUrl.trim().slice(0, 200);
    }
    if (typeof body.instagramHandle === "string") {
      store.settings.instagramHandle = body.instagramHandle.trim().slice(0, 60);
    }
    if (typeof body.hours === "string") {
      store.settings.hours = body.hours.trim().slice(0, 200);
    }
    if (typeof body.aboutText === "string" && body.aboutText.trim()) {
      store.settings.aboutText = body.aboutText.trim().slice(0, 1e3);
    }
    if (typeof body.logoUrl === "string") {
      const trimmedLogo = body.logoUrl.trim();
      if (trimmedLogo && !isSafeImagePath(trimmedLogo)) {
        res.status(400).json({ error: "URL da logomarca inv\xE1lida." });
        return;
      }
      store.settings.logoUrl = trimmedLogo;
    }
    saveStore();
    res.json(store.settings);
  });
  return app;
}

// server.ts
var __filename2 = fileURLToPath2(import.meta.url);
var __dirname2 = path2.dirname(__filename2);
var PORT = Number(process.env.PORT) || 3e3;
async function startServer() {
  const app = createApiApp();
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path2.resolve(__dirname2, "dist");
    app.use(express2.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path2.resolve(distPath, "index.html"));
    });
  }
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Brech\xF3 Maria Celina server listening on http://localhost:${PORT}`);
  });
}
startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
