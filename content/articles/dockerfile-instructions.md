---
title: Dockerfile 指令與原理
date: 2021-06-06
updated: 2026-12-26
topic: 後端
tags:
  - Docker
summary: Dockerfile 就是建置映像檔的腳本。整理常用指令，特別是 CMD 和 ENTRYPOINT 的差別，再看 docker build 背後做了什麼。
keyPoints:
  - "Dockerfile 是一種文字格式的設定檔，也就是建置映像檔的腳本。"
  - "ENTRYPOINT 決定跑哪個程式，CMD 給它預設參數。"
  - "一個指令有沒有重做，看的是快取。"
faq:
  - q: "CMD 和 ENTRYPOINT 差在哪裡？"
    a: "ENTRYPOINT 決定跑哪個程式，CMD 給它預設參數。"
legacyPath: /blogs/backEnd/2021/20210606_2.html
---

除了用 Docker Hub 上現成的映像檔，我們也可以寫 Dockerfile 做自己的，推上去給別人用。Dockerfile 是一種文字格式的設定檔，也就是建置映像檔的腳本。

![Docker 標誌](/images/posts/docker-intro/01.png)

## 一個完整的例子

```dockerfile
FROM alpine:3.22
LABEL description="這是 LABEL 的範例" version="1.0"
ENV WORKSPACE=/var/www/localhost/htdocs
WORKDIR ${WORKSPACE}
RUN apk add --no-cache apache2
RUN echo "<h3>hello docker</h3>" > index.html
EXPOSE 80
CMD ["httpd", "-D", "FOREGROUND"]
```

```bash
docker build -t my-httpd .
docker run -d -p 8083:80 --name my-httpd my-httpd
```

`-t` 是幫映像檔取名字（tag），最後的 `.` 是 build context，也就是建置時可以拿到哪個資料夾的檔案。

## 常用指令

**FROM**：從哪個基礎映像檔開始，幾乎每個 Dockerfile 都從它開頭。標上版本號，不要只寫 `latest`，不然哪天重建拿到不同的東西。

**LABEL**：`LABEL key=value`，放作者、版本、說明這類資訊。

**RUN**：建置時執行指令，結果存成一層。`RUN apk add curl` 是透過 `/bin/sh -c` 執行；`RUN ["executable", "arg"]` 是直接執行，不經過 shell。每個 `RUN` 是獨立的 shell，上一行的 `cd` 不會影響下一行，要換目錄用 `WORKDIR`。相關的指令用 `&&` 串起來，太長用 `\` 換行。

**WORKDIR**：設定後面 `RUN`、`CMD`、`ENTRYPOINT`、`COPY` 的工作目錄。可以寫很多次，相對路徑會接在前一個後面：

```dockerfile
FROM alpine:3.22
WORKDIR /a
WORKDIR b
WORKDIR c
RUN pwd
```

`pwd` 印出 `/a/b/c`。

**ENV**：`ENV KEY=value`，建置時和容器執行時都在。舊的 `ENV KEY value` 寫法不建議用了。密碼和金鑰不要放這裡，映像檔的人都看得到。

**COPY** 與 **ADD**：`COPY <src> <dest>` 把 build context 裡的檔案複製進去。`ADD` 多了兩個功能：來源可以是網址，本機的 tar 檔會自動解開。用不到那兩個功能就用 `COPY`，意圖比較清楚。

**EXPOSE**：宣告容器聽哪個 port。它比較像說明文件，不會真的開對外的 port，要靠 `docker run -p`（或 `-P` 讓 Docker 隨機配一個）。

**VOLUME**：`VOLUME ["/data"]` 宣告一個掛載點，放資料庫這類要保留的資料。

## CMD 和 ENTRYPOINT

兩個都是指定容器啟動時執行什麼，各自最後寫的那一個生效。差別用例子看最清楚：

```dockerfile
FROM alpine:3.22
ENTRYPOINT ["/bin/echo", "Hello"]
CMD ["World"]
```

```bash
docker build -t hello .
docker run --rm hello           # Hello World
docker run --rm hello Docker    # Hello Docker
```

映像檔名稱後面給的參數會整個取代 `CMD`，`ENTRYPOINT` 不受影響（真的要換得用 `--entrypoint`）。所以常見的分工是：ENTRYPOINT 決定跑哪個程式，CMD 給它預設參數。

兩個都建議用 `["..."]` 的 exec 格式。寫成 `ENTRYPOINT command` 的 shell 格式，主程序會是 shell，`docker stop` 的訊號傳不到你的程式，而且 `CMD` 會被忽略。

## docker build 背後做了什麼

1. 把 build context（Dockerfile 旁邊那些檔案）交給 Docker daemon。不想送進去的東西寫在 `.dockerignore`。
2. 照順序執行每個指令。會改到檔案系統的指令（`RUN`、`COPY`、`ADD`）各產生一層，其他多半只改映像檔的設定。
3. 所有層疊起來就是最後的映像檔。

一個指令有沒有重做，看的是快取。某一層變了，後面全部重做，所以不常變的放前面（安裝套件），常變的放後面（複製原始碼）。

新版 Docker 預設用 BuildKit 建置，以前那種一步一個暫時容器的輸出看不到了，不過分層和快取的觀念一樣。

## 推到 Docker Hub

```bash
docker login
docker tag my-httpd your-name/my-httpd:1.0
docker push your-name/my-httpd:1.0
```

---

訂正：舊版說 `RUN` 一律在根目錄執行（實際在目前的 `WORKDIR`），覆蓋 `CMD` 的示範少打了參數。
