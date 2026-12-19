# Checklist الدفاع — Campus Flow (بترتيب الورقة)

**قبل ما تقف:** `npm run dev` وبس. البيانات جاهزة (5 كورسات و15 تاسك)، مش محتاج تعمل أي حاجة تانية.
كل بند تحت بيتعمل في ثواني، والكتابة بالعامية اللي تقولها بصوت عالي.

## 2. المتطلبات الوظيفية

| # | المطلوب زي ما هي مكتوبة | اضغط فين (بالترتيب) | اللي لازم يظهر على الشاشة | تقول إيه |
| --- | --- | --- | --- | --- |
| 1 | A. Display total courses and tasks | افتح الصفحة الرئيسية (Dashboard) | كارت **Courses = 5** وكارت **Total tasks = 15** | «الداشبورد بيجمع إجمالي الكورسات والمهام من البيانات نفسها.» |
| 2 | A. Show task statistics by status (To Do, In Progress, Completed) | نفس الصفحة، كارت **Task progress** | 7 / 15 و 4 / 15 و 4 / 15 + شريط **Overall completion 27%** | «التوزيع على الحالات ونسبة الإنجاز الكلية.» |
| 3 | A. Display upcoming deadlines and recently updated tasks | نفس الصفحة، كارت **Upcoming deadlines** وتحتّه **Recently updated** | أقرب 5 ديدلاينز مرتبة بالتاريخ، وآخر 5 مهام اتعدلت | «الديدلاينز من الأقرب للأبعد، والمهام مرتبة بآخر تعديل.» |
| 4 | A. Provide navigation to application sections | الشريط الشمال + كارت **Jump to** | Courses و Tasks و Profile | «التنقل متاح من أي مكان في التطبيق.» |
| 5 | B. Display all courses | اضغط **Courses** من الشريط | 5 كروت، كل واحد فيه الكود والدكتور و«x/y tasks done» وشريط تقدم | «كل كورس في كارت، وفيه نسبة المهام اللي خلصت.» |
| 6 | B. Add a course | **+ Add course** ← اكتب `Demo Course` / `CS 999` / `Dr. Test` ← **Create course** | الكارت ظهر في الليستة + توست أخضر | «الإضافة بتروح للـ API بـ POST والليستة بتتحدث فورًا.» |
| 7 | B. Edit a course | على نفس الكارت، أيقونة **القلم** ← غيّر الاسم ← **Save changes** | الاسم اتغير + توست | «التعديل بـ PUT على نفس الكورس.» |
| 8 | B. Delete a course | على نفس الكارت، أيقونة **السلة** ← **Delete course** | مودال تأكيد ظهر فوق كل حاجة، وبعد التأكيد الكارت اختفى + توست | «بنأكد قبل أي حذف، والحذف DELETE.» |
| 9 | B. View individual course details | اضغط على اسم **CS 341** | صفحة الكورس: الكود، الدكتور، الوصف، وإحصائيات المهام | «مسار ديناميكي /courses/:id بيجيب كورس واحد من الـ API.» |
| 10 | B. Display tasks associated with each course | نفس صفحة الكورس، تحت | جدول مهام الكورس بس (4 مهام) | «بينعرض مهام الكورس ده لوحده.» |
| 11 | B. Course information: name, code, instructor, description | نفس الصفحة ← **Edit course** | الأربعة موجودين في الفورم | «كل بيانات الكورس المطلوبة موجودة وقابلة للتعديل.» |
| 12 | C. Display all tasks | اضغط **Tasks** | 15 صف، كل صف فيه الكورس والديدلاين والأولوية والحالة | «كل المهام في جدول واحد.» |
| 13 | C. Add a task | **+ New task** ← اكتب `Demo task` ← اختار كورس ← **Create task** | صف جديد + توست | «POST وبيظهر في الجدول على طول.» |
| 14 | C. Edit a task | أيقونة **القلم** في نفس الصف ← غيّر العنوان ← **Save changes** | العنوان اتغير + توست | «PUT لكل حقول المهمة.» |
| 15 | C. Delete a task | أيقونة **السلة** في نفس الصف ← **Delete task** | مودال تأكيد، وبعدها الصف اختفى | «DELETE مع تأكيد، عشان منحذفش بالغلط.» |
| 16 | C. View individual task details | اضغط على عنوان أي مهمة | صفحة المهمة: الوصف، الكورس، الديدلاين، الأولوية، تواريخ الإنشاء والتعديل | «مسار ديناميكي /tasks/:id.» |
| 17 | C. Update task status | في صفحة المهمة، أزرار الحالة ← **Completed** | الشارة اتغيرت لـ Completed + توست | «بنستخدم PATCH لأننا بنغيّر الحالة بس.» |
| 18 | C. Task information: title, description, course, due date, priority, status | **Edit task** | الستة كلهم في الفورم (الأولوية والحالة أزرار) | «كل الحقول المطلوبة، والأولوية والحالة أزرار بدل قوائم.» |
| 19 | D. Search tasks by title | Tasks ← اكتب `report` في خانة البحث | صف واحد بس | «بحث بالعنوان، والفلاتر بتتحفظ في اللينك.» |
| 20 | D. Filter by status, priority, and course | اختار **Status = To Do** و**Priority = High** | 3 صفوف | «كل فلتر بيقلل النتائج.» |
| 21 | D. Sort by due date or priority | **Sort by = Priority** ← اضغط **Ascending** (بيتحول Descending) | الترتيب اتقلب: High فوق | «ترتيب تصاعدي وتنازلي.» |
| 22 | D. Support combining filters | مع الفلاتر اللي فوق، اختار **Course = CS 341** | صف واحد + «3 filter(s) active» | «الفلاتر بتتجمع مع بعض في نفس اللحظة.» |
| 23 | E. Display and edit basic profile information | **Profile & Settings** ← غيّر **Full name** ← **Save profile** | الاسم في الكارت فوق اتغير + توست | «الحفظ بـ PUT /profile.» |
| 24 | E. Basic preferences (theme) | نفس الصفحة ← اضغط **Dark** | الصفحة بقت غامقة فورًا، والاختيار بيتحفظ | «الثيم بيتطبق لحظيًا وبيتحفظ على البروفايل.» |

## 3. المتطلبات التقنية

| # | المطلوب زي ما هي مكتوبة | اضغط فين | اللي لازم يظهر | تقول إيه |
| --- | --- | --- | --- | --- |
| 25 | React fundamentals | أي كارت كورس / أي شارة حالة | الكروت والشارات مبنية من كومبوننتس بتاخد props | «كل حاجة كومبوننت، والبيانات بتوصلها props.» |
| 26 | Hooks & Context | Tasks ← غيّر حالة أي مهمة من القائمة ← ارجع **Dashboard** | أرقام الداشبورد اتغيرت من غير ريفريش | «الستيت في Context واحد، فكل الشاشات بتتحدث مع بعض.» |
| 27 | Axios: GET | افتح **Tasks** أو **Courses** | البيانات بتظهر بعد لحظة تحميل | «كل قراءة GET عن طريق Axios.» |
| 28 | Axios: POST | (بند 6 أو 13) | عنصر جديد ظهر | «الإنشاء POST.» |
| 29 | Axios: PUT / PATCH | (بند 7 أو 14 = PUT، وبند 17 = PATCH) | التعديل ظهر | «PUT للتحديث الكامل، PATCH للحالة بس.» |
| 30 | Axios: DELETE | (بند 8 أو 15) | العنصر اختفى | «الحذف DELETE.» |
| 31 | Handle loading, error, and success states | **Profile & Settings** ← Demo API options ← Simulated failures = **Fail the next page load** ← ارجع **Dashboard** واعمل **F5** ← اضغط **Try again** | كارت خطأ «We could not load your workspace» فيه زرار **Try again**، وبعد الضغط الأرقام ترجع تظهر (5 كورسات و15 مهمة). والتحميل: سكيلتون بيبان لحظة فتح أي صفحة. والتوست الأخضر بيظهر بعد أي عملية ناجحة | «تلات حالات واضحة: تحميل، خطأ، ونجاح، وزرار Try again بيرجّع البيانات.» |
| 32 | Maintain data consistency after operations | احذف مهمة من Tasks ← اضغط **Dashboard** | العدد قلّ بمقدار واحد | «بنكتب رد الـ API في الستيت المشترك، فمفيش تعارض.» |
| 33 | React Router: routes for all main sections | الشريط الشمال | كل قسم ليه URL مختلف | «كل قسم ليه Route.» |
| 34 | Dynamic routes for course and task details | افتح أي كورس وأي مهمة | `/courses/:id` و`/tasks/:id` | «مسار ديناميكي بياخد الـ id من اللينك.» |
| 35 | Include a Not Found page | اكتب في شريط العنوان `/hello` | صفحة 404 فيها لينكات رجوع | «أي لينك غلط بيروح لصفحة Not Found.» |

**ملاحظة عن الـ ids الغلط (حاجة تانية خالص):** لو فتحت `/courses/xyz` أو `/tasks/xyz` هتظهر رسالة **Course not found** أو **Task not found**، لأن السجل نفسه مش موجود. دي حالة 404 لسجل مش موجود، ومش نفس كارت خطأ الشبكة اللي في البند 31. وصفحة الـ Not Found العامة (لينك مش موجود أصلاً زي `/hello`) هي البند 35.

## 4. الـ Bonus

| # | المطلوب زي ما هي مكتوبة | اضغط فين | اللي لازم يظهر | تقول إيه |
| --- | --- | --- | --- | --- |
| 36 | React Portals: reusable confirmation modal for destructive actions | أي **سلة حذف** (كورس أو مهمة) | مودال فوق كل حاجة، Escape يقفله، ونفس المودال مستخدم في الحذف كله | «createPortal في body، ومودال واحد متكرر الاستخدام.» |
| 37 | Refs (useRef): automatic input focusing | **+ Add course** أو **+ New task** | المؤشر جوه أول حقل على طول | «useRef + focus أول ما الفورم يفتح.» |

## 5. التسليمات

| # | المطلوب | اعرض إيه | تقول إيه |
| --- | --- | --- | --- |
| 38 | Source code | فولدر المشروع مفتوح في VS Code | «الكود كامل، وكل قسم في فولدر لوحده.» |
| 39 | GitHub repository with contributions from all members | الريبو ← **Insights** ← **Contributors** | كل حساب وعدد الـ commits بتاعته | «كل واحد عمل commits من حسابه في القسم بتاعه.» |

---

**لو الوقت قصير، دول أهم 8 بنود:** 2، 6، 17، 22، 24، 35، 36، 37.

**لو عايزة تشوف الـ loading بوضوح:** Profile & Settings ← **Demo API options** ← Response speed = **Slow (1.2 s)** ← ارجع للداشبورد. (اختياري، مش مطلوب في أي بند فوق.)
