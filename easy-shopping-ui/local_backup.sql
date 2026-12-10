--
-- PostgreSQL database dump
--

\restrict d3z7Yt0Xt3l81ms56ugxXCx8VgtQPhGtBDw6J4j8C6gFQP89axmh5ZNvARqeaar

-- Dumped from database version 18.4
-- Dumped by pg_dump version 18.4

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

ALTER TABLE IF EXISTS ONLY public.wishlists DROP CONSTRAINT IF EXISTS wishlists_user_id_fkey;
ALTER TABLE IF EXISTS ONLY public.user_saved_cards DROP CONSTRAINT IF EXISTS user_saved_cards_user_id_fkey;
ALTER TABLE IF EXISTS ONLY public.user_saved_cards DROP CONSTRAINT IF EXISTS user_saved_cards_bank_card_id_fkey;
ALTER TABLE IF EXISTS ONLY public.stores DROP CONSTRAINT IF EXISTS stores_location_id_fkey;
ALTER TABLE IF EXISTS ONLY public.store_inventory DROP CONSTRAINT IF EXISTS store_inventory_store_id_fkey;
ALTER TABLE IF EXISTS ONLY public.store_inventory DROP CONSTRAINT IF EXISTS store_inventory_clothing_category_id_fkey;
ALTER TABLE IF EXISTS ONLY public.store_inventory DROP CONSTRAINT IF EXISTS store_inventory_brand_id_fkey;
ALTER TABLE IF EXISTS ONLY public.shares DROP CONSTRAINT IF EXISTS shares_user_id_fkey;
ALTER TABLE IF EXISTS ONLY public.shares DROP CONSTRAINT IF EXISTS shares_offer_id_fkey;
ALTER TABLE IF EXISTS ONLY public.reminders DROP CONSTRAINT IF EXISTS reminders_user_id_fkey;
ALTER TABLE IF EXISTS ONLY public.reminders DROP CONSTRAINT IF EXISTS reminders_offer_id_fkey;
ALTER TABLE IF EXISTS ONLY public.offers DROP CONSTRAINT IF EXISTS offers_event_id_fkey;
ALTER TABLE IF EXISTS ONLY public.offer_stores DROP CONSTRAINT IF EXISTS offer_stores_store_id_fkey;
ALTER TABLE IF EXISTS ONLY public.offer_stores DROP CONSTRAINT IF EXISTS offer_stores_offer_id_fkey;
ALTER TABLE IF EXISTS ONLY public.offer_clothing_categories DROP CONSTRAINT IF EXISTS offer_clothing_categories_offer_id_fkey;
ALTER TABLE IF EXISTS ONLY public.offer_clothing_categories DROP CONSTRAINT IF EXISTS offer_clothing_categories_clothing_category_id_fkey;
ALTER TABLE IF EXISTS ONLY public.offer_brands DROP CONSTRAINT IF EXISTS offer_brands_offer_id_fkey;
ALTER TABLE IF EXISTS ONLY public.offer_brands DROP CONSTRAINT IF EXISTS offer_brands_brand_id_fkey;
ALTER TABLE IF EXISTS ONLY public.offer_bank_cards DROP CONSTRAINT IF EXISTS offer_bank_cards_offer_id_fkey;
ALTER TABLE IF EXISTS ONLY public.offer_bank_cards DROP CONSTRAINT IF EXISTS offer_bank_cards_bank_card_id_fkey;
ALTER TABLE IF EXISTS ONLY public.bank_cards DROP CONSTRAINT IF EXISTS bank_cards_bank_id_fkey;
DROP INDEX IF EXISTS public.uq_user_offer_reminders;
DROP INDEX IF EXISTS public.idx_stores_tags;
DROP INDEX IF EXISTS public.idx_offers_tier;
DROP INDEX IF EXISTS public.idx_offers_exclusions;
DROP INDEX IF EXISTS public.idx_offers_dates;
DROP INDEX IF EXISTS public.idx_offers_channel;
ALTER TABLE IF EXISTS ONLY public.wishlists DROP CONSTRAINT IF EXISTS wishlists_pkey;
ALTER TABLE IF EXISTS ONLY public.users DROP CONSTRAINT IF EXISTS users_pkey;
ALTER TABLE IF EXISTS ONLY public.users DROP CONSTRAINT IF EXISTS users_email_key;
ALTER TABLE IF EXISTS ONLY public.user_saved_cards DROP CONSTRAINT IF EXISTS user_saved_cards_pkey;
ALTER TABLE IF EXISTS ONLY public.user_saved_cards DROP CONSTRAINT IF EXISTS uq_user_saved_cards;
ALTER TABLE IF EXISTS ONLY public.store_inventory DROP CONSTRAINT IF EXISTS uq_store_inventory;
ALTER TABLE IF EXISTS ONLY public.offer_stores DROP CONSTRAINT IF EXISTS uq_offer_stores;
ALTER TABLE IF EXISTS ONLY public.offer_clothing_categories DROP CONSTRAINT IF EXISTS uq_offer_clothing_categories;
ALTER TABLE IF EXISTS ONLY public.offer_brands DROP CONSTRAINT IF EXISTS uq_offer_brands;
ALTER TABLE IF EXISTS ONLY public.offer_bank_cards DROP CONSTRAINT IF EXISTS uq_offer_bank_cards;
ALTER TABLE IF EXISTS ONLY public.stores DROP CONSTRAINT IF EXISTS stores_pkey;
ALTER TABLE IF EXISTS ONLY public.store_inventory DROP CONSTRAINT IF EXISTS store_inventory_pkey;
ALTER TABLE IF EXISTS ONLY public.shares DROP CONSTRAINT IF EXISTS shares_pkey;
ALTER TABLE IF EXISTS ONLY public.sale_events DROP CONSTRAINT IF EXISTS sale_events_pkey;
ALTER TABLE IF EXISTS ONLY public.reminders DROP CONSTRAINT IF EXISTS reminders_pkey;
ALTER TABLE IF EXISTS ONLY public.offers DROP CONSTRAINT IF EXISTS offers_pkey;
ALTER TABLE IF EXISTS ONLY public.offer_stores DROP CONSTRAINT IF EXISTS offer_stores_pkey;
ALTER TABLE IF EXISTS ONLY public.offer_clothing_categories DROP CONSTRAINT IF EXISTS offer_clothing_categories_pkey;
ALTER TABLE IF EXISTS ONLY public.offer_brands DROP CONSTRAINT IF EXISTS offer_brands_pkey;
ALTER TABLE IF EXISTS ONLY public.offer_bank_cards DROP CONSTRAINT IF EXISTS offer_bank_cards_pkey;
ALTER TABLE IF EXISTS ONLY public.locations DROP CONSTRAINT IF EXISTS locations_pkey;
ALTER TABLE IF EXISTS ONLY public.clothing_categories DROP CONSTRAINT IF EXISTS clothing_categories_pkey;
ALTER TABLE IF EXISTS ONLY public.brands DROP CONSTRAINT IF EXISTS brands_pkey;
ALTER TABLE IF EXISTS ONLY public.banks DROP CONSTRAINT IF EXISTS banks_pkey;
ALTER TABLE IF EXISTS ONLY public.bank_cards DROP CONSTRAINT IF EXISTS bank_cards_pkey;
ALTER TABLE IF EXISTS ONLY public._prisma_migrations DROP CONSTRAINT IF EXISTS _prisma_migrations_pkey;
ALTER TABLE IF EXISTS ONLY public."UserWishlist" DROP CONSTRAINT IF EXISTS "UserWishlist_userId_promotionId_key";
ALTER TABLE IF EXISTS ONLY public."UserWishlist" DROP CONSTRAINT IF EXISTS "UserWishlist_pkey";
ALTER TABLE IF EXISTS ONLY public."UserShare" DROP CONSTRAINT IF EXISTS "UserShare_pkey";
ALTER TABLE IF EXISTS ONLY public."UserReminder" DROP CONSTRAINT IF EXISTS "UserReminder_pkey";
ALTER TABLE IF EXISTS public.wishlists ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.users ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.user_saved_cards ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.stores ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.store_inventory ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.shares ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.sale_events ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.reminders ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.offers ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.offer_stores ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.offer_clothing_categories ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.offer_brands ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.offer_bank_cards ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.locations ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.clothing_categories ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.brands ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.banks ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.bank_cards ALTER COLUMN id DROP DEFAULT;
DROP SEQUENCE IF EXISTS public.wishlists_id_seq;
DROP TABLE IF EXISTS public.wishlists;
DROP SEQUENCE IF EXISTS public.users_id_seq;
DROP TABLE IF EXISTS public.users;
DROP SEQUENCE IF EXISTS public.user_saved_cards_id_seq;
DROP TABLE IF EXISTS public.user_saved_cards;
DROP SEQUENCE IF EXISTS public.stores_id_seq;
DROP TABLE IF EXISTS public.stores;
DROP SEQUENCE IF EXISTS public.store_inventory_id_seq;
DROP TABLE IF EXISTS public.store_inventory;
DROP SEQUENCE IF EXISTS public.shares_id_seq;
DROP TABLE IF EXISTS public.shares;
DROP SEQUENCE IF EXISTS public.sale_events_id_seq;
DROP TABLE IF EXISTS public.sale_events;
DROP SEQUENCE IF EXISTS public.reminders_id_seq;
DROP TABLE IF EXISTS public.reminders;
DROP SEQUENCE IF EXISTS public.offers_id_seq;
DROP TABLE IF EXISTS public.offers;
DROP SEQUENCE IF EXISTS public.offer_stores_id_seq;
DROP TABLE IF EXISTS public.offer_stores;
DROP SEQUENCE IF EXISTS public.offer_clothing_categories_id_seq;
DROP TABLE IF EXISTS public.offer_clothing_categories;
DROP SEQUENCE IF EXISTS public.offer_brands_id_seq;
DROP TABLE IF EXISTS public.offer_brands;
DROP SEQUENCE IF EXISTS public.offer_bank_cards_id_seq;
DROP TABLE IF EXISTS public.offer_bank_cards;
DROP SEQUENCE IF EXISTS public.locations_id_seq;
DROP TABLE IF EXISTS public.locations;
DROP SEQUENCE IF EXISTS public.clothing_categories_id_seq;
DROP TABLE IF EXISTS public.clothing_categories;
DROP SEQUENCE IF EXISTS public.brands_id_seq;
DROP TABLE IF EXISTS public.brands;
DROP SEQUENCE IF EXISTS public.banks_id_seq;
DROP TABLE IF EXISTS public.banks;
DROP SEQUENCE IF EXISTS public.bank_cards_id_seq;
DROP TABLE IF EXISTS public.bank_cards;
DROP TABLE IF EXISTS public._prisma_migrations;
DROP TABLE IF EXISTS public."UserWishlist";
DROP TABLE IF EXISTS public."UserShare";
DROP TABLE IF EXISTS public."UserReminder";
-- *not* dropping schema, since initdb creates it
--
-- Name: public; Type: SCHEMA; Schema: -; Owner: -
--

-- *not* creating schema, since initdb creates it


--
-- Name: SCHEMA public; Type: COMMENT; Schema: -; Owner: -
--

COMMENT ON SCHEMA public IS '';


SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: UserReminder; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public."UserReminder" (
    id text DEFAULT (gen_random_uuid())::text NOT NULL,
    "userId" text NOT NULL,
    "promotionId" text NOT NULL,
    "reminderDate" timestamp without time zone,
    "createdAt" timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


--
-- Name: UserShare; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public."UserShare" (
    id text DEFAULT (gen_random_uuid())::text NOT NULL,
    "userId" text NOT NULL,
    "promotionId" text NOT NULL,
    "createdAt" timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


--
-- Name: UserWishlist; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public."UserWishlist" (
    id text DEFAULT (gen_random_uuid())::text NOT NULL,
    "userId" text NOT NULL,
    "promotionId" text NOT NULL,
    "createdAt" timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


--
-- Name: _prisma_migrations; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public._prisma_migrations (
    id character varying(36) NOT NULL,
    checksum character varying(64) NOT NULL,
    finished_at timestamp with time zone,
    migration_name character varying(255) NOT NULL,
    logs text,
    rolled_back_at timestamp with time zone,
    started_at timestamp with time zone DEFAULT now() NOT NULL,
    applied_steps_count integer DEFAULT 0 NOT NULL
);


--
-- Name: bank_cards; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.bank_cards (
    id integer NOT NULL,
    bank_id integer,
    card_name character varying(100),
    card_type character varying(50)
);


--
-- Name: bank_cards_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.bank_cards_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: bank_cards_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.bank_cards_id_seq OWNED BY public.bank_cards.id;


--
-- Name: banks; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.banks (
    id integer NOT NULL,
    name character varying(100),
    logo_url character varying(255)
);


--
-- Name: banks_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.banks_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: banks_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.banks_id_seq OWNED BY public.banks.id;


--
-- Name: brands; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.brands (
    id integer NOT NULL,
    name character varying(100)
);


--
-- Name: brands_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.brands_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: brands_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.brands_id_seq OWNED BY public.brands.id;


--
-- Name: clothing_categories; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.clothing_categories (
    id integer NOT NULL,
    master_category character varying(100),
    sub_category character varying(100)
);


--
-- Name: clothing_categories_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.clothing_categories_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: clothing_categories_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.clothing_categories_id_seq OWNED BY public.clothing_categories.id;


--
-- Name: locations; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.locations (
    id integer NOT NULL,
    city character varying(100) DEFAULT 'Pune'::character varying,
    micro_location character varying(100)
);


--
-- Name: locations_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.locations_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: locations_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.locations_id_seq OWNED BY public.locations.id;


--
-- Name: offer_bank_cards; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.offer_bank_cards (
    offer_id integer,
    bank_card_id integer,
    id integer NOT NULL
);


--
-- Name: offer_bank_cards_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.offer_bank_cards_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: offer_bank_cards_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.offer_bank_cards_id_seq OWNED BY public.offer_bank_cards.id;


--
-- Name: offer_brands; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.offer_brands (
    offer_id integer,
    brand_id integer,
    id integer NOT NULL
);


--
-- Name: offer_brands_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.offer_brands_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: offer_brands_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.offer_brands_id_seq OWNED BY public.offer_brands.id;


--
-- Name: offer_clothing_categories; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.offer_clothing_categories (
    offer_id integer,
    clothing_category_id integer,
    id integer NOT NULL
);


--
-- Name: offer_clothing_categories_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.offer_clothing_categories_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: offer_clothing_categories_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.offer_clothing_categories_id_seq OWNED BY public.offer_clothing_categories.id;


--
-- Name: offer_stores; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.offer_stores (
    offer_id integer,
    store_id integer,
    id integer NOT NULL
);


--
-- Name: offer_stores_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.offer_stores_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: offer_stores_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.offer_stores_id_seq OWNED BY public.offer_stores.id;


--
-- Name: offers; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.offers (
    id integer NOT NULL,
    event_id integer,
    title character varying(255),
    description text,
    discount_value character varying(100),
    min_spend numeric,
    max_discount_amount numeric,
    promo_code character varying(100),
    is_stackable boolean DEFAULT true,
    is_store_constrained boolean,
    is_brand_constrained boolean,
    is_bank_constrained boolean,
    start_date timestamp without time zone,
    end_date timestamp without time zone,
    tier character varying(20),
    offer_type character varying(30),
    channel character varying(10) DEFAULT 'offline'::character varying,
    exclusions text[] DEFAULT '{}'::text[],
    source character varying(50) DEFAULT 'store_official'::character varying,
    confidence_score numeric(3,2) DEFAULT 0.90,
    status character varying(50),
    store_name character varying(255),
    brand_name character varying(255),
    locality character varying(255),
    discount_percentage numeric,
    CONSTRAINT ck_confidence_range CHECK (((confidence_score >= (0)::numeric) AND (confidence_score <= (1)::numeric))),
    CONSTRAINT ck_offers_channel CHECK (((channel)::text = ANY (ARRAY[('online'::character varying)::text, ('offline'::character varying)::text, ('both'::character varying)::text])))
);


--
-- Name: offers_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.offers_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: offers_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.offers_id_seq OWNED BY public.offers.id;


--
-- Name: reminders; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.reminders (
    id integer NOT NULL,
    user_id integer,
    offer_id integer,
    created_at timestamp(6) without time zone DEFAULT CURRENT_TIMESTAMP
);


--
-- Name: reminders_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.reminders_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: reminders_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.reminders_id_seq OWNED BY public.reminders.id;


--
-- Name: sale_events; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.sale_events (
    id integer NOT NULL,
    event_name character varying(255),
    start_date timestamp without time zone,
    end_date timestamp without time zone
);


--
-- Name: sale_events_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.sale_events_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: sale_events_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.sale_events_id_seq OWNED BY public.sale_events.id;


--
-- Name: shares; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.shares (
    id integer NOT NULL,
    user_id integer,
    offer_id integer,
    shared_with character varying(255),
    created_at timestamp(6) without time zone DEFAULT CURRENT_TIMESTAMP
);


--
-- Name: shares_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.shares_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: shares_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.shares_id_seq OWNED BY public.shares.id;


--
-- Name: store_inventory; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.store_inventory (
    store_id integer,
    brand_id integer,
    clothing_category_id integer,
    id integer NOT NULL
);


--
-- Name: store_inventory_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.store_inventory_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: store_inventory_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.store_inventory_id_seq OWNED BY public.store_inventory.id;


--
-- Name: stores; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.stores (
    id integer NOT NULL,
    name character varying(100),
    store_type character varying(50),
    location_id integer,
    address_details text,
    tags text[] DEFAULT '{}'::text[],
    category character varying(50) DEFAULT 'Apparel & Clothing'::character varying,
    mall_name character varying(255),
    floor_number character varying(255),
    landmark character varying(255),
    walking_directions character varying(255)
);


--
-- Name: stores_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.stores_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: stores_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.stores_id_seq OWNED BY public.stores.id;


--
-- Name: user_saved_cards; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.user_saved_cards (
    user_id integer,
    bank_card_id integer,
    id integer NOT NULL
);


--
-- Name: user_saved_cards_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.user_saved_cards_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: user_saved_cards_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.user_saved_cards_id_seq OWNED BY public.user_saved_cards.id;


--
-- Name: users; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.users (
    id integer NOT NULL,
    name character varying(100),
    default_city character varying(100),
    email character varying(100),
    password character varying(255)
);


--
-- Name: users_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.users_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: users_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.users_id_seq OWNED BY public.users.id;


--
-- Name: wishlists; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.wishlists (
    id integer NOT NULL,
    user_id integer,
    entity_type character varying(50),
    entity_id integer,
    saved_date timestamp without time zone
);


--
-- Name: wishlists_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.wishlists_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: wishlists_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.wishlists_id_seq OWNED BY public.wishlists.id;


--
-- Name: bank_cards id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.bank_cards ALTER COLUMN id SET DEFAULT nextval('public.bank_cards_id_seq'::regclass);


--
-- Name: banks id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.banks ALTER COLUMN id SET DEFAULT nextval('public.banks_id_seq'::regclass);


--
-- Name: brands id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.brands ALTER COLUMN id SET DEFAULT nextval('public.brands_id_seq'::regclass);


--
-- Name: clothing_categories id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.clothing_categories ALTER COLUMN id SET DEFAULT nextval('public.clothing_categories_id_seq'::regclass);


--
-- Name: locations id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.locations ALTER COLUMN id SET DEFAULT nextval('public.locations_id_seq'::regclass);


--
-- Name: offer_bank_cards id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.offer_bank_cards ALTER COLUMN id SET DEFAULT nextval('public.offer_bank_cards_id_seq'::regclass);


--
-- Name: offer_brands id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.offer_brands ALTER COLUMN id SET DEFAULT nextval('public.offer_brands_id_seq'::regclass);


--
-- Name: offer_clothing_categories id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.offer_clothing_categories ALTER COLUMN id SET DEFAULT nextval('public.offer_clothing_categories_id_seq'::regclass);


--
-- Name: offer_stores id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.offer_stores ALTER COLUMN id SET DEFAULT nextval('public.offer_stores_id_seq'::regclass);


--
-- Name: offers id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.offers ALTER COLUMN id SET DEFAULT nextval('public.offers_id_seq'::regclass);


--
-- Name: reminders id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.reminders ALTER COLUMN id SET DEFAULT nextval('public.reminders_id_seq'::regclass);


--
-- Name: sale_events id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sale_events ALTER COLUMN id SET DEFAULT nextval('public.sale_events_id_seq'::regclass);


--
-- Name: shares id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.shares ALTER COLUMN id SET DEFAULT nextval('public.shares_id_seq'::regclass);


--
-- Name: store_inventory id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.store_inventory ALTER COLUMN id SET DEFAULT nextval('public.store_inventory_id_seq'::regclass);


--
-- Name: stores id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.stores ALTER COLUMN id SET DEFAULT nextval('public.stores_id_seq'::regclass);


--
-- Name: user_saved_cards id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.user_saved_cards ALTER COLUMN id SET DEFAULT nextval('public.user_saved_cards_id_seq'::regclass);


--
-- Name: users id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users ALTER COLUMN id SET DEFAULT nextval('public.users_id_seq'::regclass);


--
-- Name: wishlists id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.wishlists ALTER COLUMN id SET DEFAULT nextval('public.wishlists_id_seq'::regclass);


--
-- Data for Name: UserReminder; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public."UserReminder" (id, "userId", "promotionId", "reminderDate", "createdAt") FROM stdin;
\.


--
-- Data for Name: UserShare; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public."UserShare" (id, "userId", "promotionId", "createdAt") FROM stdin;
\.


--
-- Data for Name: UserWishlist; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public."UserWishlist" (id, "userId", "promotionId", "createdAt") FROM stdin;
\.


--
-- Data for Name: _prisma_migrations; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public._prisma_migrations (id, checksum, finished_at, migration_name, logs, rolled_back_at, started_at, applied_steps_count) FROM stdin;
\.


--
-- Data for Name: bank_cards; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.bank_cards (id, bank_id, card_name, card_type) FROM stdin;
1	1	HDFC Millennia	Credit
2	2	SBI Cashback	Credit
3	3	ICICI Amazon Pay	Credit
4	4	Axis Neo	Credit
101	1	Millennia Credit	Credit
102	2	SimplyCLICK	Credit
103	3	Flipkart Axis	Credit
104	4	Amazon Pay	Credit
1001	1001	Millennia Credit	Credit
1002	1002	SimplyCLICK	Credit
5	4	SBI SimplyCLICK Credit Card	Credit
1003	1005	Millennia Credit	Credit
1004	1006	SimplyCLICK	Credit
1005	1007	Amazon Pay	Credit
1006	1008	Flipkart	Credit
\.


--
-- Data for Name: banks; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.banks (id, name, logo_url) FROM stdin;
1	HDFC Bank	https://example.com/hdfc.png
2	SBI	https://example.com/sbi.png
3	ICICI Bank	https://example.com/icici.png
4	Axis Bank	https://example.com/axis.png
1001	HDFC	hdfc_logo.png
1002	SBI	sbi_logo.png
1003	Axis	axis_logo.png
1004	ICICI	icici_logo.png
1005	Upcoming HDFC Bank	\N
1006	Upcoming SBI	\N
1007	Upcoming ICICI	\N
1008	Upcoming Axis	\N
\.


--
-- Data for Name: brands; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.brands (id, name) FROM stdin;
20	Lifestyle
21	Westside
22	Shoppers Stop
23	Jaihind Retail
24	Pallod
25	Swamini Saree
1	Levi's
2	Biba
3	Manyavar
4	U.S. Polo Assn
1001	Levi's
1002	Westside
1003	Jaihind Retail
1004	Biba
5	Levis
6	Pallod
7	Swamini Sarees
8	Myntra Fashion Store
9	Ajio Trendz
10	Tata CLiQ Luxury
1005	Zara
1006	H&M
1007	Levi's
1008	Puma
1009	FabIndia
1010	Nike
\.


--
-- Data for Name: clothing_categories; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.clothing_categories (id, master_category, sub_category) FROM stdin;
10	Men	Ethnic Wear
11	Men	Casual Shirts
12	Women	Sarees
13	Women	Dress Materials
1	Menswear	Shirts
2	Womenswear	Ethnic Wear
3	Menswear	Ethnic Wear
14	Women	Denim
1001	Men	Shirts
1002	Men	Jeans
1003	Women	Dresses & Ethnic
1004	Kids	Apparel
4	Women	Western Wear
5	Kids	Apparel
6	Men	Footwear
7	Women	Footwear
8	Accessories	Watches & Wallets
1005	Women	Dresses
1006	Men	Shirts
1007	Kids	Winterwear
1008	Men	Jeans
1009	Women	Activewear
\.


--
-- Data for Name: locations; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.locations (id, city, micro_location) FROM stdin;
1	Pune	Phoenix Marketcity, Viman Nagar
2	Pune	Laxmi Road / Deccan Gymkhana
3	Pune	Camp / MG Road
4	Pune	Kothrud
1001	Pune	Camp
1002	Pune	Viman Nagar
1003	Pune	Baner
5	Pune	Viman Nagar
1004	Pune	Upcoming Viman Nagar
1005	Pune	Upcoming Baner
1006	Pune	Upcoming KP
1007	Pune	Upcoming Kothrud
1008	Online	Online Web
\.


--
-- Data for Name: offer_bank_cards; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.offer_bank_cards (offer_id, bank_card_id, id) FROM stdin;
2	1	1
1002	101	2
5003	1001	3
5004	1002	4
2001	1	5
2002	1	6
2003	2	7
2004	3	8
2005	4	9
2006	5	10
2007	1	11
2008	2	12
2009	3	13
2010	4	14
2011	1	15
2012	3	16
2013	5	17
2014	2	18
2015	4	19
5007	101	20
5007	1001	21
5007	1003	22
5008	102	23
5008	1002	24
5008	1004	25
5012	104	26
5012	1005	27
5013	104	28
5013	1005	29
5014	101	30
5014	1001	31
5014	1003	32
5015	1006	33
5016	102	34
5016	1002	35
5016	1004	36
\.


--
-- Data for Name: offer_brands; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.offer_brands (offer_id, brand_id, id) FROM stdin;
1	1	1
1	4	2
3	2	3
3	3	4
5001	1001	5
5003	1004	6
5004	1002	7
2001	1	8
2002	3	9
2003	4	10
2004	5	11
2005	2	12
2006	7	13
2007	6	14
2008	1	15
2009	2	16
2010	3	17
2011	8	18
2012	9	19
2013	10	20
2014	8	21
2015	9	22
5007	1005	23
5008	1006	24
5009	1	25
5009	1001	26
5009	1007	27
5010	1008	28
5011	1009	29
5012	1010	30
5013	1006	31
5014	1008	32
5015	1	33
5015	1001	34
5015	1007	35
5016	1005	36
5017	1009	37
\.


--
-- Data for Name: offer_clothing_categories; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.offer_clothing_categories (offer_id, clothing_category_id, id) FROM stdin;
1000	10	1
1001	11	2
5001	1002	3
5001	1003	4
5002	1001	5
5003	1003	6
5004	1004	7
2001	1	8
2002	2	9
2003	3	10
2004	1	11
2005	3	12
2006	3	13
2007	3	14
2008	4	15
2009	5	16
2010	5	17
2011	1	18
2012	4	19
2013	3	20
2014	8	21
2015	3	22
5007	1005	23
5008	1007	24
5009	1002	25
5009	1008	26
5010	1009	27
5011	1	28
5011	1001	29
5011	1006	30
5012	1009	31
5013	1	32
5013	1001	33
5013	1006	34
5014	1009	35
5015	1002	36
5015	1008	37
5016	1005	38
5017	1007	39
\.


--
-- Data for Name: offer_stores; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.offer_stores (offer_id, store_id, id) FROM stdin;
1	2	6
1	3	7
3	1	8
3	4	9
3	5	10
1000	300	11
1001	301	12
5001	1003	13
5002	1001	14
5003	1004	15
5004	1002	16
2001	1	17
2002	3	18
2003	4	19
2004	5	20
2005	2	21
2006	7	22
2007	6	23
2008	1	24
2009	2	25
2010	3	26
2011	8	27
2012	9	28
2013	10	29
2014	8	30
2015	9	31
5007	1006	32
5008	1007	33
5009	1008	34
5010	1009	35
5011	1011	36
5012	1010	37
5013	1012	38
5014	1013	39
5015	1014	40
5016	1015	41
5017	1016	42
\.


--
-- Data for Name: offers; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.offers (id, event_id, title, description, discount_value, min_spend, max_discount_amount, promo_code, is_stackable, is_store_constrained, is_brand_constrained, is_bank_constrained, start_date, end_date, tier, offer_type, channel, exclusions, source, confidence_score, status, store_name, brand_name, locality, discount_percentage) FROM stdin;
1	1	Flat 40% Off on Western Wear	Clearance sale on all western wear	40%	0	\N	\N	t	t	\N	f	2026-08-15 00:00:00	2026-08-31 23:59:59	\N	\N	offline	{}	store_official	0.90	\N	\N	\N	\N	\N
2	1	10% Instant Discount on HDFC	Additional discount using HDFC Credit Cards	10%	2500	1000	\N	t	f	\N	t	2026-08-15 00:00:00	2026-08-31 23:59:59	\N	\N	offline	{}	store_official	0.90	\N	\N	\N	\N	\N
3	2	Buy 2 Get 1 Free - Ethnic Collection	Exclusive festive offer on sarees and kurtas	B2G1	0	\N	\N	t	t	\N	f	2026-10-01 00:00:00	2026-10-25 23:59:59	\N	\N	offline	{}	store_official	0.90	\N	\N	\N	\N	\N
1000	50	Monsoon Clearance Event	Flat 40% off on all Men Ethnic & Formal Wear.	40% Off	\N	\N	\N	t	t	f	f	2026-07-01 00:00:00	2026-09-30 23:59:59	tier-1	\N	offline	{}	store_official	0.90	\N	\N	\N	\N	\N
1001	51	Levi's Denim Fest	Buy 2 Get 1 Free on all classic denim.	Offer	\N	\N	\N	t	f	t	f	2026-07-15 00:00:00	2026-09-15 23:59:59	tier-1	\N	offline	{}	store_official	0.90	\N	\N	\N	\N	\N
1002	\N	HDFC Millennia Offer	10% Cashback on HDFC Millennia Credit Cards	10%	5000.00	1500.00	\N	t	f	f	t	2026-01-01 00:00:00	2026-12-31 23:59:59	tier-2	\N	both	{}	store_official	0.90	\N	\N	\N	\N	\N
500	1	Myntra End of Reason Sale	Flat 50% off on top clothing brands online	50% Off	\N	\N	\N	t	\N	\N	\N	2026-08-01 00:00:00	2026-09-30 23:59:59	\N	percentage	online	{}	store_official	0.90	\N	\N	\N	\N	\N
501	1	Ajio Trendz Online Offer	Extra 30% off on minimum spend of ₹1999	₹500 Off	\N	\N	\N	t	\N	\N	\N	2026-08-01 00:00:00	2026-09-30 23:59:59	\N	flat	online	{}	store_official	0.90	\N	\N	\N	\N	\N
5001	1001	Buy 2 Get 1 Free	Exclusive denim offer	B2G1 Free	0	\N	\N	t	t	t	f	2026-08-01 00:00:00	2026-09-30 23:59:59	\N	bogo	offline	{}	store_official	0.90	\N	\N	\N	\N	\N
5002	1001	Flat 20% Off	Pre-festive discount on menswear	20% Off	1500	\N	\N	t	t	f	f	2026-08-01 00:00:00	2026-09-15 23:59:59	\N	percentage	offline	{}	store_official	0.90	\N	\N	\N	\N	\N
5003	1001	End of Reason Sale	Extra discount with HDFC cards	10% Off	2000	\N	\N	t	t	f	t	2026-08-01 00:00:00	2026-08-31 23:59:59	\N	percentage	online	{}	store_official	0.90	\N	\N	\N	\N	\N
5004	1001	Festive Cashback	Cashback on SBI SimplyCLICK	10% Cashback	3000	\N	\N	t	t	t	t	2026-08-15 00:00:00	2026-10-31 23:59:59	\N	cashback	offline	{}	store_official	0.90	\N	\N	\N	\N	\N
5005	\N	Upcoming Festive Collection	Early access: Up to 50% off on premium ethnic wear.	\N	\N	\N	\N	t	\N	\N	\N	2026-10-15 00:00:00	2026-11-10 00:00:00	\N	upcoming	offline	{}	store_official	0.90	upcoming	Jaihind Retail	Jaihind	Pune	50
5006	\N	Weekend Flash Sale	Buy 2 Get 1 Free on all casuals and denim collections.	\N	\N	\N	\N	t	\N	\N	\N	2026-09-10 00:00:00	2026-09-15 00:00:00	\N	ongoing	offline	{}	store_official	0.90	ongoing	Westside	Westside	Camp, Pune	33
2001	\N	Westside Men Mega Casuals Flash Sale	Flat 40% off on all men casual shirts and denims.	\N	1500	2000	\N	t	\N	\N	\N	2026-09-01 00:00:00	2026-09-25 00:00:00	ongoing	ongoing	offline	{}	store_official	0.90	ongoing	Westside	Westside	Camp, Pune	40
2002	\N	Lifestyle Men Formal Suit Week	Extra 25% off on corporate formals with HDFC cards.	\N	3000	1500	\N	t	\N	\N	\N	2026-09-05 00:00:00	2026-09-20 00:00:00	ongoing	ongoing	offline	{}	store_official	0.90	ongoing	Lifestyle	Lifestyle	Deccan Gymkhana, Pune	25
2003	\N	Jaihind Men Festive Kurta Clearance	Up to 50% off on exclusive men ethnic wear collection.	\N	2000	5000	\N	t	\N	\N	\N	2026-08-25 00:00:00	2026-09-30 00:00:00	ongoing	ongoing	offline	{}	store_official	0.90	ongoing	Jaihind Retail	Jaihind Retail	Laxmi Road, Pune	50
2004	\N	Levis Denim Carnival	Buy 2 Get 1 Free on all men jeans and jackets.	\N	2500	3000	\N	t	\N	\N	\N	2026-09-01 00:00:00	2026-09-18 00:00:00	ongoing	ongoing	offline	{}	store_official	0.90	ongoing	Levis Store	Levis	Aundh, Pune	33
2005	\N	Shoppers Stop Women Ethnic Bonanza	Special 30% off on designer sarees and Kurtis.	\N	2000	2500	\N	t	\N	\N	\N	2026-09-02 00:00:00	2026-09-22 00:00:00	ongoing	ongoing	offline	{}	store_official	0.90	ongoing	Shoppers Stop	Shoppers Stop	Viman Nagar, Pune	30
2006	\N	Swamini Sarees Silk Special	Flat ₹1000 off on pure Kanchipuram and Paithani sarees.	\N	5000	4000	\N	t	\N	\N	\N	2026-08-30 00:00:00	2026-09-28 00:00:00	ongoing	ongoing	offline	{}	store_official	0.90	ongoing	Swamini Sarees	Swamini Sarees	Laxmi Road, Pune	40
2007	\N	Pallod Designer Studio Season Sale	Exclusive 35% off on bridal lehengas and gowns.	\N	10000	15000	\N	t	\N	\N	\N	2026-09-04 00:00:00	2026-09-25 00:00:00	ongoing	ongoing	offline	{}	store_official	0.90	ongoing	Pallod	Pallod	Deccan Gymkhana, Pune	35
2008	\N	Westside Western Wear Markdown	Flat 50% off on women western dresses and tops.	\N	1200	2000	\N	t	\N	\N	\N	2026-09-01 00:00:00	2026-09-19 00:00:00	ongoing	ongoing	offline	{}	store_official	0.90	ongoing	Westside	Westside	Camp, Pune	50
2009	\N	Shoppers Stop Kids Carnival	Flat 30% off on kids festive and casual wear.	\N	1000	1500	\N	t	\N	\N	\N	2026-09-03 00:00:00	2026-09-21 00:00:00	ongoing	ongoing	offline	{}	store_official	0.90	ongoing	Shoppers Stop	Shoppers Stop	Viman Nagar, Pune	30
2010	\N	Lifestyle Kids Playwear Blowout	Buy 2 Get 1 Free on all kids clothing ranges.	\N	1500	2000	\N	t	\N	\N	\N	2026-09-01 00:00:00	2026-09-20 00:00:00	ongoing	ongoing	offline	{}	store_official	0.90	ongoing	Lifestyle	Lifestyle	Deccan Gymkhana, Pune	33
2011	\N	Myntra End of Reason Online Preview	Up to 60% off across top apparel brands online.	\N	999	3000	\N	t	\N	\N	\N	2026-09-01 00:00:00	2026-09-30 00:00:00	ongoing	ongoing	online	{}	store_official	0.90	ongoing	Myntra Fashion Store	Myntra Fashion Store	Online	60
2012	\N	Ajio Weekend Trendz Dhamaka	Flat 50% off + Extra 10% with ICICI credit cards.	\N	1499	2500	\N	t	\N	\N	\N	2026-09-06 00:00:00	2026-09-15 00:00:00	ongoing	ongoing	online	{}	store_official	0.90	ongoing	Ajio Trendz	Ajio Trendz	Online	50
2013	\N	Tata CLiQ Luxury Fest	Up to 45% off on premium designer labels online.	\N	4999	10000	\N	t	\N	\N	\N	2026-09-01 00:00:00	2026-09-25 00:00:00	ongoing	ongoing	online	{}	store_official	0.90	ongoing	Tata CLiQ Luxury	Tata CLiQ Luxury	Online	45
2014	\N	Myntra Footwear & Accessories Blitz	Flat 40% off on branded shoes, watches, and bags online.	\N	1200	2000	\N	t	\N	\N	\N	2026-09-04 00:00:00	2026-09-20 00:00:00	ongoing	ongoing	online	{}	store_official	0.90	ongoing	Myntra Fashion Store	Myntra Fashion Store	Online	40
2015	\N	Ajio Ethnic Fest Online	Extra 35% off on festive kurtas and ethnic sets online.	\N	1000	2000	\N	t	\N	\N	\N	2026-09-02 00:00:00	2026-09-28 00:00:00	ongoing	ongoing	online	{}	store_official	0.90	ongoing	Ajio Trendz	Ajio Trendz	Online	35
5007	\N	Zara Winter Preview	Get ready for winter	40% Off	\N	\N	\N	t	\N	\N	\N	2026-10-01 00:00:00	2026-10-15 00:00:00	upcoming	\N	offline	{}	store_official	0.90	upcoming	\N	\N	\N	\N
5008	\N	H&M Festive Early Access	Festive collection	Flat ₹500	\N	\N	\N	t	\N	\N	\N	2026-10-05 00:00:00	2026-10-10 00:00:00	upcoming	\N	offline	{}	store_official	0.90	upcoming	\N	\N	\N	\N
5009	\N	Levi's Denim Days	Exclusive preview	Buy 2 Get 1	\N	\N	\N	t	\N	\N	\N	2026-10-10 00:00:00	2026-10-20 00:00:00	upcoming	\N	offline	{}	store_official	0.90	upcoming	\N	\N	\N	\N
5010	\N	Puma Activewear Launch	New arrivals	50% Off	\N	\N	\N	t	\N	\N	\N	2026-10-15 00:00:00	2026-10-25 00:00:00	upcoming	\N	offline	{}	store_official	0.90	upcoming	\N	\N	\N	\N
5011	\N	FabIndia Ethnic Showcase	Handcrafted collection	20% Off	\N	\N	\N	t	\N	\N	\N	2026-10-20 00:00:00	2026-10-30 00:00:00	upcoming	\N	offline	{}	store_official	0.90	upcoming	\N	\N	\N	\N
5012	\N	Nike Sneaker Drop	Exclusive offline preview	10% Off	\N	\N	\N	t	\N	\N	\N	2026-10-25 00:00:00	2026-11-05 00:00:00	upcoming	\N	offline	{}	store_official	0.90	upcoming	\N	\N	\N	\N
5013	\N	Myntra Big Fashion Fest	Biggest fashion sale	70% Off	\N	\N	\N	t	\N	\N	\N	2026-10-01 00:00:00	2026-10-05 00:00:00	upcoming	\N	online	{}	store_official	0.90	upcoming	\N	\N	\N	\N
5014	\N	Amazon Great Indian Fest	Blockbuster deals	80% Off	\N	\N	\N	t	\N	\N	\N	2026-10-05 00:00:00	2026-10-10 00:00:00	upcoming	\N	online	{}	store_official	0.90	upcoming	\N	\N	\N	\N
5015	\N	Flipkart Big Billion Days	Crazy deals	80% Off	\N	\N	\N	t	\N	\N	\N	2026-10-06 00:00:00	2026-10-11 00:00:00	upcoming	\N	online	{}	store_official	0.90	upcoming	\N	\N	\N	\N
5016	\N	Ajio Mania Preview	Trendy styles	60% Off	\N	\N	\N	t	\N	\N	\N	2026-10-10 00:00:00	2026-10-15 00:00:00	upcoming	\N	online	{}	store_official	0.90	upcoming	\N	\N	\N	\N
5017	\N	Tata Cliq Ten Ten Sale	10/10 blockbusters	50% Off	\N	\N	\N	t	\N	\N	\N	2026-10-08 00:00:00	2026-10-12 00:00:00	upcoming	\N	online	{}	store_official	0.90	upcoming	\N	\N	\N	\N
\.


--
-- Data for Name: reminders; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.reminders (id, user_id, offer_id, created_at) FROM stdin;
1	1	2005	2026-09-16 01:06:15.531305
2	1	2007	2026-09-16 01:16:08.26815
3	1	2004	2026-09-16 01:27:43.453488
4	1	5006	2026-09-16 01:27:46.225169
5	3	5012	2026-09-17 15:31:58.155382
\.


--
-- Data for Name: sale_events; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.sale_events (id, event_name, start_date, end_date) FROM stdin;
1	August End of Season Sale	2026-08-15 00:00:00	2026-08-31 23:59:59
2	Pre-Diwali Fashion Fest	2026-10-01 00:00:00	2026-10-25 23:59:59
50	Monsoon Clearance Event	2026-07-01 00:00:00	2026-09-30 23:59:59
51	Denim Fest	2026-07-15 00:00:00	2026-09-15 23:59:59
1001	Festive Season Kickoff	2026-08-01 00:00:00	2026-09-30 23:59:59
\.


--
-- Data for Name: shares; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.shares (id, user_id, offer_id, shared_with, created_at) FROM stdin;
\.


--
-- Data for Name: store_inventory; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.store_inventory (store_id, brand_id, clothing_category_id, id) FROM stdin;
2	1	1	1
2	4	1	2
4	2	2	3
1	3	3	4
300	23	10	5
301	21	13	6
302	20	11	7
\.


--
-- Data for Name: stores; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.stores (id, name, store_type, location_id, address_details, tags, category, mall_name, floor_number, landmark, walking_directions) FROM stdin;
1	Jaihind Retail	Clothing Outlet	2	Laxmi Road Menswear Hub	{}	Apparel & Clothing	\N	\N	\N	\N
2	Lifestyle	Department Store	1	Ground Floor, Phoenix Marketcity	{}	Apparel & Clothing	\N	\N	\N	\N
3	Westside	Department Store	3	Moledina Road, Camp	{}	Apparel & Clothing	\N	\N	\N	\N
4	Pallod	Ethnic Wear	2	Bhandarkar Road, Deccan	{}	Apparel & Clothing	\N	\N	\N	\N
5	Swamini Sarees	Ethnic Wear	2	Kumthekar Road	{}	Apparel & Clothing	\N	\N	\N	\N
300	Jaihind Retail	offline	1	MG Road, Camp, Pune	{ethnic,menswear}	Apparel & Clothing	\N	\N	\N	\N
301	Westside	offline	3	Westend Mall, Baner, Pune	{fashion,clothing}	Apparel & Clothing	Westend Mall	\N	\N	\N
302	Shoppers Stop	offline	2	Phoenix Marketcity, Viman Nagar, Pune	{multi-brand,department-store}	Apparel & Clothing	Phoenix Marketcity	\N	\N	\N
400	Myntra	online	\N	Online Platform - Digital Storefront	{fashion,apparel,online-shopping}	Apparel & Clothing	Web / App	\N	\N	\N
401	Ajio	online	\N	Online Platform - Digital Storefront	{fashion,apparel,trending}	Apparel & Clothing	Web / App	\N	\N	\N
402	Tata CLiQ	online	\N	Online Platform - Digital Storefront	{luxury,apparel,brands}	Apparel & Clothing	Web / App	\N	\N	\N
403	Flipkart Fashion	online	\N	Online Platform - Digital Storefront	{apparel,budget,family}	Apparel & Clothing	Web / App	\N	\N	\N
1001	Jaihind Retail	offline	1001	MG Road, Camp	{ethnic,menswear}	Apparel & Clothing	\N	\N	\N	\N
1002	Westside	offline	1003	Westend Mall, Baner	{fashion,clothing}	Apparel & Clothing	Westend Mall	\N	\N	\N
1003	Levi's Store	offline	1002	Phoenix Marketcity	{denim,casual}	Apparel & Clothing	Phoenix Marketcity	\N	\N	\N
1004	Myntra	online	\N	Online Platform	{fashion,online-shopping}	Apparel & Clothing	Web / App	\N	\N	\N
1005	Ajio	online	\N	Online Platform	{fashion,trending}	Apparel & Clothing	Web / App	\N	\N	\N
6	Pallod	offline	3	Deccan Gymkhana, Pune	{}	Apparel & Clothing	Pallod Arcade	Ground & 1st	\N	\N
7	Swamini Sarees	offline	2	Laxmi Road, Pune	{}	Apparel & Clothing	Swamini House	First Floor	\N	\N
8	Myntra Fashion Store	online	\N	Online Platform	{}	Apparel & Clothing	Digital Store	Online	\N	\N
9	Ajio Trendz	online	\N	Online Platform	{}	Apparel & Clothing	Digital Store	Online	\N	\N
10	Tata CLiQ Luxury	online	\N	Online Platform	{}	Apparel & Clothing	Digital Store	Online	\N	\N
1006	Phoenix Mall (Upcoming)	mall	1004	\N	{}	Apparel & Clothing	\N	\N	\N	\N
1007	Westend (Upcoming)	mall	1005	\N	{}	Apparel & Clothing	\N	\N	\N	\N
1008	KP High Street (Upcoming)	high_street	1006	\N	{}	Apparel & Clothing	\N	\N	\N	\N
1009	Kothrud Outlet (Upcoming)	outlet	1007	\N	{}	Apparel & Clothing	\N	\N	\N	\N
1010	Nike Exclusive (Upcoming)	high_street	1005	\N	{}	Apparel & Clothing	\N	\N	\N	\N
1011	FabIndia Studio (Upcoming)	outlet	1006	\N	{}	Apparel & Clothing	\N	\N	\N	\N
1012	Myntra Online	online	1008	\N	{}	Apparel & Clothing	\N	\N	\N	\N
1013	Amazon Online	online	1008	\N	{}	Apparel & Clothing	\N	\N	\N	\N
1014	Flipkart Online	online	1008	\N	{}	Apparel & Clothing	\N	\N	\N	\N
1015	Ajio Online	online	1008	\N	{}	Apparel & Clothing	\N	\N	\N	\N
1016	Tata Cliq Online	online	1008	\N	{}	Apparel & Clothing	\N	\N	\N	\N
\.


--
-- Data for Name: user_saved_cards; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.user_saved_cards (user_id, bank_card_id, id) FROM stdin;
900	101	1
\.


--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.users (id, name, default_city, email, password) FROM stdin;
900	Swapnil	Pune	\N	\N
2	swapnil	\N	swapniljadhav171@gmail.com	$2b$10$7l2SaUMrYmIqO9tjv7uTVOJ5pZAxEM4Ss9CNrA1/FW6sAeTfgWx1G
1	neha	\N	nehaswapnilj@gmail.com	$2b$10$m3I1/UyUqZ0iKlI9nynRPekbLv5olqEqtIFp4mjJbEuvNzksat2cW
3	naira	\N	nehaj931994@gmail.com	$2b$10$5yeS4LXnjLZuAqLxur/R7eNYRVwz9bsjbLN3Ts27aG82udq6kR6iS
\.


--
-- Data for Name: wishlists; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.wishlists (id, user_id, entity_type, entity_id, saved_date) FROM stdin;
1	1	offer	2001	2026-09-16 12:56:56.607519
2	1	offer	2003	2026-09-16 12:56:57.800676
3	1	offer	2005	2026-09-16 12:56:59.19495
5	3	offer	5008	2026-09-17 15:31:27.604395
6	3	offer	1	2026-09-17 15:33:15.878764
7	3	offer	2	2026-09-17 15:33:18.255343
\.


--
-- Name: bank_cards_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.bank_cards_id_seq', 1006, true);


--
-- Name: banks_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.banks_id_seq', 1008, true);


--
-- Name: brands_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.brands_id_seq', 1010, true);


--
-- Name: clothing_categories_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.clothing_categories_id_seq', 1009, true);


--
-- Name: locations_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.locations_id_seq', 1008, true);


--
-- Name: offer_bank_cards_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.offer_bank_cards_id_seq', 36, true);


--
-- Name: offer_brands_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.offer_brands_id_seq', 37, true);


--
-- Name: offer_clothing_categories_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.offer_clothing_categories_id_seq', 39, true);


--
-- Name: offer_stores_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.offer_stores_id_seq', 42, true);


--
-- Name: offers_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.offers_id_seq', 5017, true);


--
-- Name: reminders_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.reminders_id_seq', 5, true);


--
-- Name: sale_events_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.sale_events_id_seq', 1, false);


--
-- Name: shares_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.shares_id_seq', 1, false);


--
-- Name: store_inventory_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.store_inventory_id_seq', 7, true);


--
-- Name: stores_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.stores_id_seq', 1016, true);


--
-- Name: user_saved_cards_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.user_saved_cards_id_seq', 1, true);


--
-- Name: users_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.users_id_seq', 3, true);


--
-- Name: wishlists_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.wishlists_id_seq', 7, true);


--
-- Name: UserReminder UserReminder_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."UserReminder"
    ADD CONSTRAINT "UserReminder_pkey" PRIMARY KEY (id);


--
-- Name: UserShare UserShare_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."UserShare"
    ADD CONSTRAINT "UserShare_pkey" PRIMARY KEY (id);


--
-- Name: UserWishlist UserWishlist_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."UserWishlist"
    ADD CONSTRAINT "UserWishlist_pkey" PRIMARY KEY (id);


--
-- Name: UserWishlist UserWishlist_userId_promotionId_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."UserWishlist"
    ADD CONSTRAINT "UserWishlist_userId_promotionId_key" UNIQUE ("userId", "promotionId");


--
-- Name: _prisma_migrations _prisma_migrations_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public._prisma_migrations
    ADD CONSTRAINT _prisma_migrations_pkey PRIMARY KEY (id);


--
-- Name: bank_cards bank_cards_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.bank_cards
    ADD CONSTRAINT bank_cards_pkey PRIMARY KEY (id);


--
-- Name: banks banks_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.banks
    ADD CONSTRAINT banks_pkey PRIMARY KEY (id);


--
-- Name: brands brands_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.brands
    ADD CONSTRAINT brands_pkey PRIMARY KEY (id);


--
-- Name: clothing_categories clothing_categories_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.clothing_categories
    ADD CONSTRAINT clothing_categories_pkey PRIMARY KEY (id);


--
-- Name: locations locations_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.locations
    ADD CONSTRAINT locations_pkey PRIMARY KEY (id);


--
-- Name: offer_bank_cards offer_bank_cards_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.offer_bank_cards
    ADD CONSTRAINT offer_bank_cards_pkey PRIMARY KEY (id);


--
-- Name: offer_brands offer_brands_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.offer_brands
    ADD CONSTRAINT offer_brands_pkey PRIMARY KEY (id);


--
-- Name: offer_clothing_categories offer_clothing_categories_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.offer_clothing_categories
    ADD CONSTRAINT offer_clothing_categories_pkey PRIMARY KEY (id);


--
-- Name: offer_stores offer_stores_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.offer_stores
    ADD CONSTRAINT offer_stores_pkey PRIMARY KEY (id);


--
-- Name: offers offers_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.offers
    ADD CONSTRAINT offers_pkey PRIMARY KEY (id);


--
-- Name: reminders reminders_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.reminders
    ADD CONSTRAINT reminders_pkey PRIMARY KEY (id);


--
-- Name: sale_events sale_events_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sale_events
    ADD CONSTRAINT sale_events_pkey PRIMARY KEY (id);


--
-- Name: shares shares_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.shares
    ADD CONSTRAINT shares_pkey PRIMARY KEY (id);


--
-- Name: store_inventory store_inventory_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.store_inventory
    ADD CONSTRAINT store_inventory_pkey PRIMARY KEY (id);


--
-- Name: stores stores_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.stores
    ADD CONSTRAINT stores_pkey PRIMARY KEY (id);


--
-- Name: offer_bank_cards uq_offer_bank_cards; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.offer_bank_cards
    ADD CONSTRAINT uq_offer_bank_cards UNIQUE (offer_id, bank_card_id);


--
-- Name: offer_brands uq_offer_brands; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.offer_brands
    ADD CONSTRAINT uq_offer_brands UNIQUE (offer_id, brand_id);


--
-- Name: offer_clothing_categories uq_offer_clothing_categories; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.offer_clothing_categories
    ADD CONSTRAINT uq_offer_clothing_categories UNIQUE (offer_id, clothing_category_id);


--
-- Name: offer_stores uq_offer_stores; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.offer_stores
    ADD CONSTRAINT uq_offer_stores UNIQUE (offer_id, store_id);


--
-- Name: store_inventory uq_store_inventory; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.store_inventory
    ADD CONSTRAINT uq_store_inventory UNIQUE (store_id, brand_id, clothing_category_id);


--
-- Name: user_saved_cards uq_user_saved_cards; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.user_saved_cards
    ADD CONSTRAINT uq_user_saved_cards UNIQUE (user_id, bank_card_id);


--
-- Name: user_saved_cards user_saved_cards_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.user_saved_cards
    ADD CONSTRAINT user_saved_cards_pkey PRIMARY KEY (id);


--
-- Name: users users_email_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key UNIQUE (email);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: wishlists wishlists_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.wishlists
    ADD CONSTRAINT wishlists_pkey PRIMARY KEY (id);


--
-- Name: idx_offers_channel; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_offers_channel ON public.offers USING btree (channel);


--
-- Name: idx_offers_dates; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_offers_dates ON public.offers USING btree (start_date, end_date);


--
-- Name: idx_offers_exclusions; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_offers_exclusions ON public.offers USING gin (exclusions);


--
-- Name: idx_offers_tier; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_offers_tier ON public.offers USING btree (tier);


--
-- Name: idx_stores_tags; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_stores_tags ON public.stores USING gin (tags);


--
-- Name: uq_user_offer_reminders; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX uq_user_offer_reminders ON public.reminders USING btree (user_id, offer_id);


--
-- Name: bank_cards bank_cards_bank_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.bank_cards
    ADD CONSTRAINT bank_cards_bank_id_fkey FOREIGN KEY (bank_id) REFERENCES public.banks(id);


--
-- Name: offer_bank_cards offer_bank_cards_bank_card_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.offer_bank_cards
    ADD CONSTRAINT offer_bank_cards_bank_card_id_fkey FOREIGN KEY (bank_card_id) REFERENCES public.bank_cards(id);


--
-- Name: offer_bank_cards offer_bank_cards_offer_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.offer_bank_cards
    ADD CONSTRAINT offer_bank_cards_offer_id_fkey FOREIGN KEY (offer_id) REFERENCES public.offers(id);


--
-- Name: offer_brands offer_brands_brand_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.offer_brands
    ADD CONSTRAINT offer_brands_brand_id_fkey FOREIGN KEY (brand_id) REFERENCES public.brands(id);


--
-- Name: offer_brands offer_brands_offer_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.offer_brands
    ADD CONSTRAINT offer_brands_offer_id_fkey FOREIGN KEY (offer_id) REFERENCES public.offers(id);


--
-- Name: offer_clothing_categories offer_clothing_categories_clothing_category_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.offer_clothing_categories
    ADD CONSTRAINT offer_clothing_categories_clothing_category_id_fkey FOREIGN KEY (clothing_category_id) REFERENCES public.clothing_categories(id);


--
-- Name: offer_clothing_categories offer_clothing_categories_offer_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.offer_clothing_categories
    ADD CONSTRAINT offer_clothing_categories_offer_id_fkey FOREIGN KEY (offer_id) REFERENCES public.offers(id);


--
-- Name: offer_stores offer_stores_offer_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.offer_stores
    ADD CONSTRAINT offer_stores_offer_id_fkey FOREIGN KEY (offer_id) REFERENCES public.offers(id);


--
-- Name: offer_stores offer_stores_store_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.offer_stores
    ADD CONSTRAINT offer_stores_store_id_fkey FOREIGN KEY (store_id) REFERENCES public.stores(id);


--
-- Name: offers offers_event_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.offers
    ADD CONSTRAINT offers_event_id_fkey FOREIGN KEY (event_id) REFERENCES public.sale_events(id);


--
-- Name: reminders reminders_offer_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.reminders
    ADD CONSTRAINT reminders_offer_id_fkey FOREIGN KEY (offer_id) REFERENCES public.offers(id) ON DELETE CASCADE;


--
-- Name: reminders reminders_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.reminders
    ADD CONSTRAINT reminders_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: shares shares_offer_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.shares
    ADD CONSTRAINT shares_offer_id_fkey FOREIGN KEY (offer_id) REFERENCES public.offers(id) ON DELETE CASCADE;


--
-- Name: shares shares_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.shares
    ADD CONSTRAINT shares_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: store_inventory store_inventory_brand_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.store_inventory
    ADD CONSTRAINT store_inventory_brand_id_fkey FOREIGN KEY (brand_id) REFERENCES public.brands(id);


--
-- Name: store_inventory store_inventory_clothing_category_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.store_inventory
    ADD CONSTRAINT store_inventory_clothing_category_id_fkey FOREIGN KEY (clothing_category_id) REFERENCES public.clothing_categories(id);


--
-- Name: store_inventory store_inventory_store_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.store_inventory
    ADD CONSTRAINT store_inventory_store_id_fkey FOREIGN KEY (store_id) REFERENCES public.stores(id);


--
-- Name: stores stores_location_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.stores
    ADD CONSTRAINT stores_location_id_fkey FOREIGN KEY (location_id) REFERENCES public.locations(id);


--
-- Name: user_saved_cards user_saved_cards_bank_card_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.user_saved_cards
    ADD CONSTRAINT user_saved_cards_bank_card_id_fkey FOREIGN KEY (bank_card_id) REFERENCES public.bank_cards(id);


--
-- Name: user_saved_cards user_saved_cards_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.user_saved_cards
    ADD CONSTRAINT user_saved_cards_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- Name: wishlists wishlists_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.wishlists
    ADD CONSTRAINT wishlists_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- PostgreSQL database dump complete
--

\unrestrict d3z7Yt0Xt3l81ms56ugxXCx8VgtQPhGtBDw6J4j8C6gFQP89axmh5ZNvARqeaar

