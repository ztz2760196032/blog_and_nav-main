# 个人博客 & 导航站
一个基于 **Vue 3 + Vite** 的纯前端个人站点，不依赖任何后端服务。  
所有内容数据（博客、个人信息、导航链接）都存放在本地 `data/` 目录中，通过 **编辑 JSON / Markdown 文件** 即可完成新增或修改。

## 1. 环境准备

请先安装：
- Node.js：推荐 18 及以上版本
- npm：随 Node 一起安装即可

检查版本：

```bash
node -v
npm -v
```
## 2. 项目运行方式

当前目录结构如下：
```text
blog_and_nav/
  ├── package.json
  ├── vite.config.js
  ├── index.html
  ├── src/
  └── data/
```

### 2.1 安装依赖

```bash
cd blog_and_nav
npm install
```

### 2.2 启动本地开发服务器

```bash
npm run dev
```

浏览器访问：

* 主页（博客）：`http://localhost:5173/`

> 本项目为纯前端，无需启动任何后端服务。

### 2.3 构建生产版本

```bash
npm run build
```

构建完成后，会生成：

```text
frontend/
  └── dist/
      ├── index.html
      └── assets/...
```

将 `dist/` 部署到任意静态托管环境如Nginx、Apache、静态网站托管平台等，并同时提供 `data/` 目录用于存放内容与图片资源。

## 3. 目录结构简要说明

只列出和“内容维护”相关的部分：

```text
blog_and_nav/
├── index.html
├── package.json
├── vite.config.js
├── README.md
├── data/
│   ├── blog/
│   │   ├── posts.json        # 博客文章列表（元数据）
│   │   └── posts/
│   │       └── <id>.md       # 每篇文章的 Markdown 正文
│   ├── profile/
│   │   └── profile.md        # 个人信息页 Markdown
│   └── nav/
│       ├── nav-items.json    # 导航站链接配置
│       └── images/           # 导航图标图片
└── src/
    ├── main.js               # 前端入口
    ├── App.vue               # 根组件，包含顶部导航栏
    ├── pages/
    │   ├── BlogPage.vue      # 博客页
    │   ├── ProfilePage.vue   # 个人信息页
    │   └── NavSitePage.vue   # 导航站页
    ├── components/
    │   ├── Navbar.vue        # 顶部导航栏（博客/个人信息/导航站）
    │   └── MarkdownView.vue  # Markdown 渲染组件
    └── router/
        └── index.js          # 路由配置
```


## 4. 通过文件维护内容

### 4.1 博客文章

**文件位置：**

* 列表元数据：`data/blog/posts.json`
* 文章正文：`data/blog/posts/<id>.md`

#### 4.1.1 posts.json 结构

`posts.json` 是一个数组，每一项代表一篇文章，例如：

```json
[
  {
    "id": "hello-world",
    "title": "写给未来的自己",
    "date": "2025-11-26",
    "author": "smalljoe",
    "summary": "个人站点搭建完成后的第一篇记录。",
    "tags": ["随笔", "生活记录"],
    "cover": "/data/blog/covers/hello-world.jpg",
    "md": "/data/blog/posts/hello-world.md"
  }
]
```
字段含义（可根据实际需要增减，但建议保持这几个）：

* `id`：文章唯一标识，同时用作 Markdown 文件名的一部分（如 `hello-world.md`）。
* `title`：文章标题。
* `date`：发布日期（字符串即可，如 `"2025-11-26"`）。
* `author`：作者名称。
* `summary`：摘要，在列表中展示。
* `tags`：标签数组。
* `cover`：封面图片路径（可选），通常是 `/data/blog/covers/xxx.jpg`。
* `md`：Markdown 正文的路径，通常是 `/data/blog/posts/<id>.md`。

#### 4.1.2 新增一篇博客

1. 在 `data/blog/posts.json` 中追加一条记录，例如：

   ```json
   {
     "id": "my-new-post",
     "title": "我的新文章",
     "date": "2025-12-01",
     "author": "smalljoe",
     "summary": "这是新文章的摘要。",
     "tags": ["技术", "Demo"],
     "cover": "/data/blog/covers/my-new-post.jpg",
     "md": "/data/blog/posts/my-new-post.md"
   }
   ```

2. 在 `data/blog/posts/` 目录下，新建 `my-new-post.md` 文件，写入正文：

   ```md
   # 我的新文章

   这里是正文内容，可以使用 Markdown 语法。
   ```

3. 刷新浏览器 `/blog` 页面即可看到新文章；点击列表项或访问 `/blog/my-new-post` 可以查看详情。

#### 4.1.3 编辑或删除文章

* **编辑**：直接修改 `posts.json` 对应条目和 Markdown 文件内容。
* **删除**：

  * 从 `posts.json` 中删除对应条目；
  * 视需要删除 `data/blog/posts/<id>.md` 文件（以及封面图等）。


### 4.2 个人信息页

**文件位置：**

* `data/profile/profile.md`

这是一个普通的 Markdown 文件，用来渲染 `/profile` 页面。



### 4.3 导航站链接

**文件位置：**

* 配置：`data/nav/nav-items.json`
* 图标图片：`data/nav/images/`

#### 4.3.1 nav-items.json 结构

`nav-items.json` 是一个数组，每个元素是一条导航卡片，例如：

```json
[
  {
    "id": "github",
    "title": "GitHub",
    "category": "开发 / 代码托管",
    "desc": "全球最大开源代码托管平台。",
    "url": "https://github.com",
    "image": "/data/nav/images/github.png"
  },
  {
    "id": "mi",
    "title": "小米官网",
    "category": "数码 / 消费电子",
    "desc": "小米手机 / 电脑 / 生态链官网。",
    "url": "https://www.mi.com",
    "image": "/data/nav/images/mi.png"
  }
]
```

字段含义：

* `id`：该条导航的唯一标识。
* `title`：显示在卡片上的标题。
* `category`：所属类别，用于顶部分类切换。
* `desc`：描述文字。
* `url`：点击卡片后跳转的链接。
* `image`：卡片图标图片路径（建议放在 `/data/nav/images/` 下）。

#### 4.3.2 新增导航链接

1. 在 `data/nav/nav-items.json` 中添加一条记录，例如：

   ```json
   {
     "id": "chatgpt",
     "title": "ChatGPT",
     "category": "AI / 工具",
     "desc": "对话式大模型助手。",
     "url": "https://chat.openai.com",
     "image": "/data/nav/images/chatgpt.png"
   }
   ```

2. 将对应图片 `chatgpt.png` 放到 `data/nav/images/` 目录中。

3. 刷新 `/nav` 页面即可看到新卡片。

#### 4.3.3 修改类别分组

* 页面顶部的分类标签由 `nav-items.json` 中的 `category` 字段自动聚合而来。
* 如果你给多条记录使用同一个 `category`，它们会在同一个分类下展示。

---

### 4.4 静态资源路径说明

站点中所有图片等资源，建议统一挂在 `/data/` 路径下，例如：

* 头像：`/data/profile/avatar.jpg`
* 博客封面：`/data/blog/covers/xxx.jpg`
* 导航图标：`/data/nav/images/xxx.png`

本地开发时：

* 直接把这些文件放在本地 `frontend/data/...` 目录下；
* 前端通过相对路径 `/data/...` 访问；

生产部署时：

* 确保服务器将 `/data/` 映射到你上传的 `data/` 目录。
* 例如 Nginx 可以配置：

  ```nginx
  location /data/ {
    alias /var/www/site/data/;
  }
  ```
![个人页面](data/img/page_my.png)
![导航页面](data/img/page_nav.png)
![博客页面](data/img/page_blog.png)
