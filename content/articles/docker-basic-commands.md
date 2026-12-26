---
title: Docker 基本概念與指令
date: 2021-06-06
updated: 2026-12-26
topic: 後端
tags:
  - Docker
summary: 映像檔、容器、倉庫是什麼，常用的 docker 指令怎麼下，最後跑一個 nginx 練習。
keyPoints:
  - "Docker 映像檔是一個模板，用來產生容器。"
  - "容器是用映像檔建立出來的執行實例，可以被建立、啟動、停止、刪除。"
  - "容器裡的主程序結束，容器就停了，但不會自己消失。"
faq:
  - q: "容器執行完為什麼馬上就停了？"
    a: "容器裡的主程序結束，容器就停了，但不會自己消失。"
legacyPath: /blogs/backEnd/2021/20210606_1.html
---

Docker 的歷史和為什麼要用它，在[上一篇](/articles/docker-intro)講過了，這次來說明怎麼操作。

![Docker 標誌](/images/posts/docker-intro/01.png)

## 三個名詞

**映像檔（image）**：Docker 映像檔是一個模板，用來產生容器。一個映像檔裡可以是一個完整的網頁服務、MySQL 資料庫或一套 Ubuntu 的使用者空間。想跑 Node.js 程式，直接到 Docker Hub 抓 `node` 映像檔就好，不用自己打包執行環境。也可以寫 [Dockerfile](/articles/dockerfile-instructions) 自己做。

**容器（container）**：容器是用映像檔建立出來的執行實例，可以被建立、啟動、停止、刪除。容器之間彼此隔離，可以想成一個程式加上它需要的簡易版 Linux 環境。映像檔是唯讀的，容器啟動時會在最上面疊一層可寫層。隔離不等於絕對安全，來路不明的映像檔不要亂跑。

**倉庫（repository）和 registry**：repository 是同一個映像檔不同版本（tag）的集合，registry 是放很多 repository 的伺服器。最大的公開 registry 是 Docker Hub。用法跟 GitHub 很像，靠 `push`、`pull` 上傳下載。

## 常用指令

```bash
docker images      # 本機有哪些映像檔
docker ps          # 正在執行的容器（等於 docker container ls）
docker ps -a       # 所有容器，包含停掉的
```

### 執行一個映像檔

格式是 `docker run [選項] 映像檔 [指令]`（`docker container run` 的簡寫）。

```bash
docker run --name hello alpine ls /
```

這會用 `alpine` 建一個叫 `hello` 的容器，列出根目錄後結束。容器裡的主程序結束，容器就停了，但不會自己消失。用 `docker ps -a` 還看得到它，之後要用同一個名字得先 `docker rm hello`。只想跑完就丟，加 `--rm`：

```bash
docker run --rm alpine ls /
```

### 互動模式

```bash
docker run -it --rm alpine sh
```

`-i` 保持標準輸入開著，`-t` 分配一個終端機，合起來就能像進到一台機器一樣操作。`exit` 離開後容器就停了。

### 背景執行

```bash
docker run -d --name idle alpine tail -f /dev/null
```

`-d` 是丟到背景。`tail -f /dev/null` 是個常見的小招：它永遠等不到東西、也不會結束，容器就一直活著，方便你進去摸。正式的服務（像 nginx）本身就會一直跑，不需要這招。

### 進到執行中的容器、看 log

```bash
docker exec -it idle sh
docker logs idle
```

`exec` 是在已經執行中的容器裡再跑一個指令。服務起不來的時候，第一件事就是看 `docker logs`。

### 停止與刪除

```bash
docker stop idle       # 停止容器
docker rm hello idle   # 刪除容器
docker rmi alpine      # 刪除映像檔
```

還有容器在用的映像檔刪不掉，要先把容器刪掉。

## 練習：跑一個 nginx

```bash
docker pull nginx:alpine
docker run -d -p 8081:80 --name web nginx:alpine
```

`-p 8081:80` 是把主機的 8081 接到容器的 80。打開 `http://localhost:8081` 就能看到 nginx 歡迎頁。

想換成自己的網頁，用 `-v` 把主機的資料夾掛進去（主機路徑在前、容器路徑在後）：

```bash
mkdir site && echo '<h1>hello docker</h1>' > site/index.html
docker run -d -p 8082:80 -v "$PWD/site:/usr/share/nginx/html:ro" --name web2 nginx:alpine
```

玩完收掉：`docker rm -f web web2`。

---

訂正：舊版說容器跑完會自動清掉（要加 `--rm` 才會），`-v` 的格式也寫錯了。
