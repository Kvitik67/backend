--
-- PostgreSQL database dump
--

\restrict Zq4N8inNzlvFJICeSrhfGuvEMSylBvEI4s5ZH4HVh0QmKHxbqEY8FgPO68ecPeF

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

--
-- Data for Name: accounts_user; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.accounts_user (id, password, last_login, is_superuser, username, first_name, last_name, email, is_staff, is_active, date_joined, role) FROM stdin;
1	pbkdf2_sha256$1000000$TOzapGoiToXUN36yhtb0p0$5aaYgBBqA9vkNI3i7MqDZL6leaREUQQ/BMFmo8ArOPk=	\N	t	admin	Администратор	Системы		t	t	2026-12-14 02:52:19.515058+03	admin
2	pbkdf2_sha256$1000000$5Ojfopl7DPvexSlpleOquh$xlr8TIyh1HJPlBTHTCQdnAxW2jHV85INm23xuoP7ynw=	\N	f	sklad	Ольга	Кладовщик		f	t	2026-12-14 02:52:20.211355+03	storekeeper
3	pbkdf2_sha256$1000000$SQXnKNd4XjwIvaV2xEThBU$0aVaazRWHhn1p8M0NRIvABD+9wCTmFp2GaLKn3EUcBY=	\N	f	viewer	Наблюдатель	Отчётов		f	t	2026-12-14 02:52:20.898795+03	viewer
\.


--
-- Data for Name: auth_group; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.auth_group (id, name) FROM stdin;
\.


--
-- Data for Name: accounts_user_groups; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.accounts_user_groups (id, user_id, group_id) FROM stdin;
\.


--
-- Data for Name: django_content_type; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.django_content_type (id, app_label, model) FROM stdin;
1	admin	logentry
2	auth	permission
3	auth	group
4	contenttypes	contenttype
5	sessions	session
6	accounts	user
7	equipment	equipmenttype
8	equipment	location
9	equipment	employee
10	equipment	equipment
11	equipment	movement
12	equipment	repair
13	equipment	writeoff
\.


--
-- Data for Name: auth_permission; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.auth_permission (id, name, content_type_id, codename) FROM stdin;
1	Can add log entry	1	add_logentry
2	Can change log entry	1	change_logentry
3	Can delete log entry	1	delete_logentry
4	Can view log entry	1	view_logentry
5	Can add permission	2	add_permission
6	Can change permission	2	change_permission
7	Can delete permission	2	delete_permission
8	Can view permission	2	view_permission
9	Can add group	3	add_group
10	Can change group	3	change_group
11	Can delete group	3	delete_group
12	Can view group	3	view_group
13	Can add content type	4	add_contenttype
14	Can change content type	4	change_contenttype
15	Can delete content type	4	delete_contenttype
16	Can view content type	4	view_contenttype
17	Can add session	5	add_session
18	Can change session	5	change_session
19	Can delete session	5	delete_session
20	Can view session	5	view_session
21	Can add Пользователь	6	add_user
22	Can change Пользователь	6	change_user
23	Can delete Пользователь	6	delete_user
24	Can view Пользователь	6	view_user
25	Can add Тип оборудования	7	add_equipmenttype
26	Can change Тип оборудования	7	change_equipmenttype
27	Can delete Тип оборудования	7	delete_equipmenttype
28	Can view Тип оборудования	7	view_equipmenttype
29	Can add Помещение	8	add_location
30	Can change Помещение	8	change_location
31	Can delete Помещение	8	delete_location
32	Can view Помещение	8	view_location
33	Can add Сотрудник	9	add_employee
34	Can change Сотрудник	9	change_employee
35	Can delete Сотрудник	9	delete_employee
36	Can view Сотрудник	9	view_employee
37	Can add Оборудование	10	add_equipment
38	Can change Оборудование	10	change_equipment
39	Can delete Оборудование	10	delete_equipment
40	Can view Оборудование	10	view_equipment
41	Can add Перемещение	11	add_movement
42	Can change Перемещение	11	change_movement
43	Can delete Перемещение	11	delete_movement
44	Can view Перемещение	11	view_movement
45	Can add Ремонт	12	add_repair
46	Can change Ремонт	12	change_repair
47	Can delete Ремонт	12	delete_repair
48	Can view Ремонт	12	view_repair
49	Can add Списание	13	add_writeoff
50	Can change Списание	13	change_writeoff
51	Can delete Списание	13	delete_writeoff
52	Can view Списание	13	view_writeoff
\.


--
-- Data for Name: accounts_user_user_permissions; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.accounts_user_user_permissions (id, user_id, permission_id) FROM stdin;
\.


--
-- Data for Name: auth_group_permissions; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.auth_group_permissions (id, group_id, permission_id) FROM stdin;
\.


--
-- Data for Name: django_admin_log; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.django_admin_log (id, action_time, object_id, object_repr, action_flag, change_message, content_type_id, user_id) FROM stdin;
\.


--
-- Data for Name: django_migrations; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.django_migrations (id, app, name, applied) FROM stdin;
1	contenttypes	0001_initial	2026-12-14 02:52:18.062798+03
2	contenttypes	0002_remove_content_type_name	2026-12-14 02:52:18.067921+03
3	auth	0001_initial	2026-12-14 02:52:18.09656+03
4	auth	0002_alter_permission_name_max_length	2026-12-14 02:52:18.100137+03
5	auth	0003_alter_user_email_max_length	2026-12-14 02:52:18.103194+03
6	auth	0004_alter_user_username_opts	2026-12-14 02:52:18.106795+03
7	auth	0005_alter_user_last_login_null	2026-12-14 02:52:18.110364+03
8	auth	0006_require_contenttypes_0002	2026-12-14 02:52:18.110873+03
9	auth	0007_alter_validators_add_error_messages	2026-12-14 02:52:18.113933+03
10	auth	0008_alter_user_username_max_length	2026-12-14 02:52:18.11752+03
11	auth	0009_alter_user_last_name_max_length	2026-12-14 02:52:18.120575+03
12	auth	0010_alter_group_name_max_length	2026-12-14 02:52:18.126206+03
13	auth	0011_update_proxy_permissions	2026-12-14 02:52:18.129267+03
14	auth	0012_alter_user_first_name_max_length	2026-12-14 02:52:18.133342+03
15	accounts	0001_initial	2026-12-14 02:52:18.167181+03
16	admin	0001_initial	2026-12-14 02:52:18.18253+03
17	admin	0002_logentry_remove_auto_add	2026-12-14 02:52:18.187143+03
18	admin	0003_logentry_add_action_flag_choices	2026-12-14 02:52:18.192237+03
19	equipment	0001_initial	2026-12-14 02:52:18.298468+03
20	sessions	0001_initial	2026-12-14 02:52:18.306139+03
\.


--
-- Data for Name: django_session; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.django_session (session_key, session_data, expire_date) FROM stdin;
\.


--
-- Data for Name: equipment_location; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.equipment_location (id, name, building, room, description) FROM stdin;
1	Склад ИТ	Корпус А	101	
2	Бухгалтерия	Корпус А	102	
3	Отдел разработки	Корпус Б	203	
4	Дирекция	Корпус А	301	
5	Серверная	Корпус Б	104	
6	Отдел продаж	Корпус Б	205	
\.


--
-- Data for Name: equipment_employee; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.equipment_employee (id, full_name, "position", department, email, phone, is_active, user_id, location_id) FROM stdin;
1	Иванов Иван Иванович	Генеральный директор	Дирекция	иванов@example.ru	+7 (900) 000-00-00	t	\N	4
2	Петрова Анна Сергеевна	Главный бухгалтер	Бухгалтерия	петрова@example.ru	+7 (900) 000-00-00	t	\N	2
3	Сидоров Пётр Алексеевич	Программист	Отдел разработки	сидоров@example.ru	+7 (900) 000-00-00	t	\N	3
4	Кузнецова Мария Викторовна	Менеджер по продажам	Отдел продаж	кузнецова@example.ru	+7 (900) 000-00-00	t	\N	6
5	Смирнов Алексей Николаевич	Системный администратор	ИТ-отдел	смирнов@example.ru	+7 (900) 000-00-00	t	\N	5
\.


--
-- Data for Name: equipment_equipmenttype; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.equipment_equipmenttype (id, name, category, description) FROM stdin;
1	Системный блок	computer	
2	Ноутбук	laptop	
3	Монитор	monitor	
4	Принтер	peripheral	
5	МФУ	peripheral	
6	Клавиатура	peripheral	
7	Коммутатор	network	
8	ИБП	other	
\.


--
-- Data for Name: equipment_equipment; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.equipment_equipment (id, inventory_number, name, serial_number, manufacturer, model_name, status, purchase_date, price, warranty_until, notes, created_at, updated_at, created_by_id, employee_id, type_id, location_id) FROM stdin;
1	INV-0001	Системный блок офисный	DL7010-001	Dell	OptiPlex 7010	in_use	2024-10-05	68000.00	2026-10-05		2026-12-14 02:52:21.619031+03	2026-12-14 02:52:21.619031+03	1	3	1	3
2	INV-0002	Ноутбук	LN-T14-778	Lenovo	ThinkPad T14	in_use	2025-11-09	95000.00	2027-11-09		2026-12-14 02:52:21.621596+03	2026-12-14 02:52:21.621596+03	1	1	2	4
3	INV-0003	Ноутбук	AP-MBA-552	Apple	MacBook Air M2	in_use	2026-05-28	130000.00	2028-05-27		2026-12-14 02:52:21.623128+03	2026-12-14 02:52:21.623128+03	1	3	2	3
4	INV-0004	Монитор 27"	SM-27-0091	Samsung	S27R650	in_use	2025-04-23	23000.00	2027-04-23		2026-12-14 02:52:21.624663+03	2026-12-14 02:52:21.624663+03	1	2	3	2
5	INV-0005	МФУ лазерное	HP-M428-341	HP	LaserJet M428	in_stock	2025-01-13	41000.00	2027-01-13		2026-12-14 02:52:21.626193+03	2026-12-14 02:52:21.626193+03	1	\N	5	2
6	INV-0006	Принтер ч/б	BR-2350-118	Brother	HL-L2350	in_use	2025-08-01	17500.00	2027-08-01		2026-12-14 02:52:21.627732+03	2026-12-14 02:52:21.627732+03	1	4	4	6
7	INV-0007	Монитор 24"	LG-24-6677	LG	24MK430	in_stock	2025-12-29	14500.00	2027-12-29		2026-12-14 02:52:21.629261+03	2026-12-14 02:52:21.629261+03	1	\N	3	1
8	INV-0008	Коммутатор 24 порта	CS-350-0901	Cisco	SG350-24	under_repair	2024-06-27	72000.00	2026-06-27		2026-12-14 02:52:21.6308+03	2026-12-14 02:52:21.6308+03	1	\N	7	5
9	INV-0009	Клавиатура проводная	LG-K120-5541	Logitech	K120	in_stock	2024-12-14	1900.00	2026-12-14		2026-12-14 02:52:21.632333+03	2026-12-14 02:52:21.632333+03	1	\N	6	1
10	INV-0010	ИБП 1500ВА	APC-1500-330	APC	BR1500GI	in_use	2025-04-03	31000.00	2027-04-03		2026-12-14 02:52:21.633354+03	2026-12-14 02:52:21.633354+03	1	\N	8	5
11	INV-0011	Ноутбук	HP-450-889	HP	ProBook 450	in_use	2026-02-17	78000.00	2028-02-17		2026-12-14 02:52:21.634882+03	2026-12-14 02:52:21.634882+03	1	4	2	6
12	INV-0012	Системный блок	HP-400-221	HP	ProDesk 400	in_stock	2026-08-16	55000.00	2028-08-15		2026-12-14 02:52:21.636406+03	2026-12-14 02:52:21.636406+03	1	\N	1	1
13	INV-0013	Монитор 22"	AC-22-4402	Acer	V226HQL	in_stock	2023-02-13	11000.00	2025-02-12		2026-12-14 02:52:21.637941+03	2026-12-14 02:52:21.637941+03	1	\N	3	1
14	INV-0014	Принтер струйный	CN-G3411-002	Canon	PIXMA G3411	written_off	2022-11-05	21000.00	2024-11-04		2026-12-14 02:52:21.638958+03	2026-12-14 02:52:21.638958+03	1	\N	4	1
\.


--
-- Data for Name: equipment_movement; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.equipment_movement (id, movement_type, moved_at, comment, created_by_id, employee_id, equipment_id, location_id) FROM stdin;
1	issue	2026-10-15 02:52:21.639471+03	Выдача для работы	2	3	1	3
2	issue	2026-10-20 02:52:21.644593+03	Выдача руководителю	2	1	2	4
3	issue	2026-11-04 02:52:21.646629+03	Замена старого ноутбука	2	3	3	3
4	issue	2026-11-09 02:52:21.648167+03	Оборудование рабочего места	2	2	4	2
5	issue	2026-11-14 02:52:21.6497+03	Печать договоров	2	4	6	6
6	issue	2026-11-24 02:52:21.651243+03	Выдача для командировок	2	4	11	6
7	transfer	2026-11-29 02:52:21.65278+03	Перенос в серверную	2	\N	8	5
8	return	2026-12-04 02:52:21.654316+03	Возврат перед списанием	2	\N	14	1
\.


--
-- Data for Name: equipment_repair; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.equipment_repair (id, status, started_at, finished_at, problem, contractor, cost, created_by_id, equipment_id) FROM stdin;
1	in_progress	2026-12-11	\N	Не включается после скачка напряжения, неисправен блок питания	ООО «Сервис-ИТ»	\N	2	8
2	done	2026-10-30	2026-11-04	Мерцание подсветки	ИП Ремонт-Монитор	2500.00	2	7
\.


--
-- Data for Name: equipment_writeoff; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.equipment_writeoff (id, written_off_at, reason, act_number, created_by_id, equipment_id) FROM stdin;
1	2026-12-09	Физический износ, ремонт экономически нецелесообразен	АКТ-2026/03	1	14
\.


--
-- Name: accounts_user_groups_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.accounts_user_groups_id_seq', 1, false);


--
-- Name: accounts_user_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.accounts_user_id_seq', 3, true);


--
-- Name: accounts_user_user_permissions_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.accounts_user_user_permissions_id_seq', 1, false);


--
-- Name: auth_group_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.auth_group_id_seq', 1, false);


--
-- Name: auth_group_permissions_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.auth_group_permissions_id_seq', 1, false);


--
-- Name: auth_permission_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.auth_permission_id_seq', 52, true);


--
-- Name: django_admin_log_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.django_admin_log_id_seq', 1, false);


--
-- Name: django_content_type_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.django_content_type_id_seq', 13, true);


--
-- Name: django_migrations_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.django_migrations_id_seq', 20, true);


--
-- Name: equipment_employee_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.equipment_employee_id_seq', 5, true);


--
-- Name: equipment_equipment_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.equipment_equipment_id_seq', 14, true);


--
-- Name: equipment_equipmenttype_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.equipment_equipmenttype_id_seq', 8, true);


--
-- Name: equipment_location_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.equipment_location_id_seq', 6, true);


--
-- Name: equipment_movement_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.equipment_movement_id_seq', 8, true);


--
-- Name: equipment_repair_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.equipment_repair_id_seq', 2, true);


--
-- Name: equipment_writeoff_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.equipment_writeoff_id_seq', 1, true);


--
-- PostgreSQL database dump complete
--

\unrestrict Zq4N8inNzlvFJICeSrhfGuvEMSylBvEI4s5ZH4HVh0QmKHxbqEY8FgPO68ecPeF

