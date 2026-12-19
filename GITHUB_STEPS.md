# خطوات الرفع على GitHub (لكل الفريق)

الهدف: ريبو واحد فيه المشروع كامل، وكل زميل عنده commits حقيقية من حسابه هو، وكل واحد بيلمس فولدره بس.

**قبل أي حاجة، اعرف فولدرك:**

| الزميل | فولدره | القسم |
| --- | --- | --- |
| A | `src/sections/dashboard/` | الداشبورد |
| B | `src/sections/courses/` | الكورسات |
| C | `src/sections/tasks/` | التاسكات + البحث والفلترة والترتيب |
| D | `src/sections/profile/` | البروفايل والإعدادات |
| مالك المشروع | `src/core/`, `src/App.jsx`, `src/main.jsx` | السكافولد المشترك (API، الستيت، التصميم، الروتس) |

> فولدر `src/core/` مش تبع حد، أي تعديل فيه يتنسّق مع مالك المشروع الأول.

---

## 0. مرة واحدة على جهاز كل واحد

1. نزّل Git من `https://git-scm.com/downloads` وثبّته (Next لحد الآخر).
2. اعمل حساب على GitHub لو مش عندك.
3. افتح Terminal (أو Git Bash) واكتب بياناتك، **باسمك إنت**:
   ```bash
   git config --global user.name "اسمك الحقيقي"
   git config --global user.email "الإيميل اللي على GitHub"
   ```
4. تأكد:
   ```bash
   git config --global --list
   ```

---

## 1. مالك المشروع: أول رفع (مرة واحدة)

**أ) اعمل ريبو فاضي على GitHub:** من الموقع ← New repository ← الاسم `campus-flow` ← Public ← **من غير** ما تعلّم على Add a README أو .gitignore (عشان مفيش تعارض) ← Create.

**ب) من جهازك، جوه فولدر المشروع:**

```bash
cd campus-flow
git init
git add .
git commit -m "chore: scaffold Campus Flow (routing, API layer, shared UI)"
git branch -M main
git remote add origin https://github.com/<USERNAME>/campus-flow.git
git push -u origin main
```

بدّل `<USERNAME>` باسم حسابك على GitHub.

**ج) تأكد إن الرفع نجح:** اعمل Refresh للصفحة على GitHub، لازم تلاقي الفولدرات والملفات. وتأكد إن `node_modules` **مش** مرفوعة (لأنها في `.gitignore`).

---

## 2. كل زميل: يجيب المشروع ويعمل فرع باسمه

```bash
git clone https://github.com/<USERNAME>/campus-flow.git
cd campus-flow
npm install
git checkout -b section/dashboard      # بدّل dashboard باسم قسمك
```

الأسماء المقترحة للفروع: `section/dashboard`, `section/courses`, `section/tasks`, `section/profile`.

**شغّل المشروع الأول عشان تتأكد إنه شغال عندك:**

```bash
npm run dev
```

---

## 3. كل زميل: يعمل تعديل حقيقي في فولدره، وبعدين commit

مهم: التعديل لازم يكون شغل حقيقي في قسمك، مش سطر فاضي، عشان الـ commit يبقى ليه معنى قدام الدكتور.

**أمثلة تعديلات لكل قسم:**

| القسم | أفكار تعديل حقيقية |
| --- | --- |
| Dashboard | زوّد كارت «أقرب ديدلاين» باسم الكورس، أو غيّر ترتيب الأقسام، أو زوّد فلتر «الأسبوع ده» في قائمة الديدلاينز |
| Courses | زوّد عدّاد «عدد المهام المفتوحة» على الكارت، أو حسّن رسالة الحذف، أو أضف تحقق إن كود المادة مش فاضي |
| Tasks | زوّد خيار ترتيب «الأحدث إنشاءً»، أو أضف زرار «إزالة الفلاتر» في مكان أوضح، أو أظهر عدد النتائج بشكل مختلف |
| Profile | زوّد حقل «رقم الموبايل» أو «لينك LinkedIn» في الفورم والبروفايل، أو أضف خيار ثيم «System» |

**بعد ما تخلّص التعديل وتتأكد إن الصفحة شغالة:**

```bash
git status                                  # تشوف إيه اللي اتغير
git add src/sections/dashboard              # فولدرك بس
git commit -m "feat(dashboard): add weekly progress summary"
git push -u origin section/dashboard
```

لو حاولت تعمل `git add .` وهيظهر معاك ملفات بره فولدرك، شيلها: `git restore --staged <path>`.

---

## 4. كل زميل: يعمل Pull Request

1. افتح الريبو على GitHub، هتلاقي زرار **Compare & pull request** للفرع اللي رفعته.
2. العنوان مثلًا: `Dashboard: weekly progress summary`.
3. في الوصف اكتب سطرين: عملت إيه، وإزاي تجربه.
4. **Create pull request**.

**مالك المشروع** يراجع (Files changed) ويعمل **Merge pull request**، وبعدها **Delete branch**.

---

## 5. بعد الدمج: الكل يحدّث نسخته

```bash
git checkout main
git pull origin main
npm install          # لو حد ضاف مكتبة
npm run dev
```

---

## 6. أوامر هتحتاجها

```bash
git status                     # إيه اللي اتغير عندي
git diff                       # التفاصيل
git log --oneline -10          # آخر 10 commits
git branch                     # أنا في أنهي فرع
git checkout main              # أروح على main
git checkout section/tasks     # أرجع لفرعي
git pull --rebase origin main  # أحدّث فرعي بأحدث main
```

**لو حصل تعارض (conflict):** افتح الملف اللي فيه علامات `<<<<<<<`، اختار الكود الصح، امسح العلامات، وبعدها:

```bash
git add <الملف>
git rebase --continue
```

---

## 7. تحذيرات مهمة

- **ممنوع** حد يعمل commit باسم حد تاني بـ `git config user.name`. GitHub بيسجل الحساب اللي عمل الـ push، وده بيبان تزوير، وممكن يتحسب غش. كل واحد يعمل commits من حسابه.
- **ممنوع** ترفع `node_modules` أو `dist` (موجودين في `.gitignore`). لو اترفعوا بالغلط:
  ```bash
  git rm -r --cached node_modules
  git commit -m "chore: stop tracking node_modules"
  ```
- ممنوع تلمس فولدر حد تاني في نفس الـ PR. لو محتاج تعديل مشترك، كلّم مالك المشروع.
- متعملش `git push --force` على `main` أبدًا.

---

## 8. لو الدكتور طلب لينك الريبو

ابعت لينك الريبو الأساسي: `https://github.com/<USERNAME>/campus-flow`

ولإثبات مساهمة كل واحد: من صفحة الريبو ← **Insights** ← **Contributors**، هتلاقي كل حساب وعدد الـ commits بتاعته.

---

## 9. مشاكل شائعة وحلولها

| المشكلة | الحل |
| --- | --- |
| `Support for password authentication was removed` | GitHub مش بيقبل الباسورد. استخدم Personal Access Token: من GitHub ← Settings ← Developer settings ← Personal access tokens ← Generate new token (classic) ← علّم على `repo` ← انسخ التوكن واستخدمه مكان الباسورد. أو استخدم GitHub Desktop |
| `failed to push some refs` | اكتب `git pull --rebase origin main` وبعدها `git push` |
| `fatal: not a git repository` | إنت مش جوه فولدر المشروع، اعمل `cd campus-flow` |
| `src refspec ... does not match any` | لسه معمولش commit، اكتب `git add` و`git commit` الأول |
| الريبو فيه `node_modules` | شيلها بالأمر اللي فوق، وتأكد إن `.gitignore` موجود |
| الصفحة فاضية عند زميل بعد `npm run dev` | نسي `npm install` |
