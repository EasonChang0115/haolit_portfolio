---
title: Docker 介紹
date: 2021-04-25
updated: 2026-12-26
topic: 後端
tags:
  - Docker
summary: Docker 把程式和它需要的環境打包成 image，再用 container 跑起來。這篇從「一台主機跑多個服務會互相影響」講起，比較實體機、VM、容器，最後用一個十行左右的 Node.js 範例走一次 build 和 run。
keyPoints:
  - "container 是一個被隔離起來的 process，跟同一台機器上的其他 container 共用 kernel。"
  - "image 是打包好的唯讀範本，container 是拿 image 跑起來的實例。"
  - "在 macOS 和 Windows 上跑 Linux container，Docker Desktop 會在背後開一台 Linux VM。"
faq:
  - q: "Docker 和虛擬機差在哪？"
    a: "VM 每台都有自己的 kernel 和完整的作業系統；container 是一個被隔離起來的 process，跟同一台機器上的其他 container 共用 kernel。"
  - q: "image 和 container 是什麼關係？"
    a: "image 是打包好的唯讀範本，container 是拿 image 跑起來的實例。"
  - q: "同一個 image 是不是到哪裡都能跑？"
    a: "不一定，image 有分作業系統和 CPU 架構，在 arm64 的 Mac 上建的 image，直接放到 amd64 的伺服器會跑不起來。"
legacyPath: /blogs/backEnd/2021/20210425_1.html
---

程式在我電腦上能跑，換一台機器就壞了。或是同一台主機放了好幾個服務，其中一個出事，其他的跟著遭殃。Docker 要解決的大概就是這類問題：把程式和它需要的環境一起打包，搬到哪裡都用同一包跑起來，彼此又不會互相干擾。

![Docker 標誌](/images/posts/docker-intro/01.png)

## 部署是怎麼演進過來的

起點很單純：一台主機、一套作業系統、上面裝好幾個應用程式。大家共用同一份套件和設定，版本會打架，某個程式把記憶體吃光，其他的也一起倒。

那要怎麼隔開？

### 一個應用程式配一台主機

最直接的做法。彼此完全不影響，缺點是貴，機器大部分時間都閒著。

### 虛擬機（VM）

用 Hypervisor 在一台實體機上切出好幾台虛擬機，每個應用程式住一台。隔離做得很好，代價是 VM 每台都要開一套完整的作業系統，開機要時間，光是作業系統就吃掉不少記憶體和硬碟。

### 容器

差別在這裡：VM 每台都有自己的 kernel 和完整的作業系統；container 是一個被隔離起來的 process，跟同一台機器上的其他 container 共用 kernel。在 Linux 上，靠 kernel 本身的 namespaces 決定它看得到什麼（自己的檔案系統、網路、process 清單），靠 cgroups 限制它能用多少 CPU 和記憶體。

因為不用開整套作業系統，啟動通常是秒級的事，同一台機器能放的數量也比 VM 多很多。

那 VM 是不是可以丟了？沒有。共用 kernel 代表隔離沒有 VM 那麼硬，要跑不信任的程式、或需要不同 kernel 的時候，還是得用 VM。實務上很常見的是兩個一起用：雲端開 VM，VM 裡面跑容器。

我原本這篇寫 Docker 是建立在 Linux 容器（LXC）上面。最早期確實是，但 Docker 0.9 之後就改用自己的實作，現在底下是 containerd 和 runc。

## Dockerfile、image、container

這三個東西的關係弄清楚，後面就順了。

![流程圖：Dockerfile 產生 Docker Image，再執行成 Docker Container](/images/posts/docker-intro/07.png)

- Dockerfile 是一份文字檔，寫著怎麼把環境做出來。
- image 是打包好的唯讀範本，container 是拿 image 跑起來的實例。
- 同一個 image 可以開很多個 container。

如果要打比方，Dockerfile 是食譜，image 是照食譜做好、冷凍起來的料理，container 是加熱上桌的那一份。

## 實際跑一次

光看圖很空，直接來。先裝好 Docker，然後開一個空資料夾放兩個檔案。

`server.js`：

```javascript
const http = require('node:http');

http
  .createServer((req, res) => {
    res.end(`Hello from Node ${process.version}\n`);
  })
  .listen(3000);
```

`Dockerfile`：

```dockerfile
FROM node:24-alpine
WORKDIR /app
COPY server.js .
EXPOSE 3000
CMD ["node", "server.js"]
```

建 image，然後跑起來：

```shellscript
docker build -t hello-node .
docker run -d --rm -p 3000:3000 --name hello hello-node
curl http://localhost:3000
```

會看到 `Hello from Node v24...`。電腦上就算沒裝 Node.js 也一樣，因為 Node.js 在 image 裡面。`-p 3000:3000` 是把主機的 3000 port 接到 container 的 3000 port；`EXPOSE` 只是註明用途，沒有 `-p` 外面一樣連不到。用完收掉：

```shellscript
docker stop hello
```

想看它是不是真的共用 kernel，停掉之前可以跑 `docker exec hello uname -r`。在 Mac 上用 Docker Desktop 跑，印出來的是一個結尾為 `linuxkit` 的 Linux 版本號，不是 macOS 的。為什麼？往下看。

## Linux、macOS、Windows 上有什麼差

Linux 上裝 Docker Engine 就能直接用，容器用的是這台機器的 kernel。

Linux container 需要 Linux kernel，所以在 macOS 和 Windows 上跑 Linux container，Docker Desktop 會在背後開一台 Linux VM。Windows 上現在建議走 WSL 2。Windows 另外有原生的 Windows container，不過大部分專案用的是 Linux container。

![層級圖：Windows 或 MacOS 上經由 Hypervisor、VM、Linux 執行 Docker Engine 與容器](/images/posts/docker-intro/06.png)

## 拿來做什麼

### 簡化部署

以前部署是先拿到程式碼，再裝環境，最後下指令讓它跑起來。

![示意圖：部署前需要程式碼、環境安裝與安裝指令](/images/posts/docker-intro/02.png)

裝環境很花時間，指令一多又容易打錯。用 Docker 的話，這三件事在 build image 的時候做完，部署的機器只要把 image 拉下來跑。

![示意圖：簡化部署流程，Docker 把程式碼、環境與指令打包成部署包](/images/posts/docker-intro/03.png)

### 在不同機器上用同一包

image 可以推到 Docker Hub 或公司自己的 registry，別台機器拉下來就能跑。

![示意圖：跨平台部署，Docker Hub 上的映像檔可在 Linux、Windows、MacOS 執行](/images/posts/docker-intro/04.png)

這裡有個坑。同一個 image 是不是到哪裡都能跑？不一定，image 有分作業系統和 CPU 架構，在 arm64 的 Mac 上建的 image，直接放到 amd64 的伺服器會跑不起來。要在建的時候指定平台，例如 `docker build --platform linux/amd64`，或建一個同時包含兩種架構的 [multi-platform image](https://docs.docker.com/build/building/multi-platform/)。

### 乾淨的測試環境

資料庫也可以這樣處理。把資料庫、初始化的 SQL 和測試資料準備好，要測的時候開一組全新的容器，測完整個丟掉，下次又是一樣的起點。

![示意圖：用 Docker 建立乾淨的測試環境，測試完就清空](/images/posts/docker-intro/05.png)

反過來說，container 裡寫入的資料，刪掉 container 就沒了。要留下來的東西要放 volume。

## 什麼時候不一定需要

一個純靜態網站丟到靜態託管服務就好；一個只有自己在跑的小腳本，也不用特別包一層。服務有好幾個、多人開發、或部署的機器不只一台的時候，Docker 省下的時間才明顯。

下一步可以看 [Dockerfile 指令](/articles/dockerfile-instructions)和 [Docker 基本指令](/articles/docker-basic-commands)。

訂正說明（2026-12-26）：更正了「Docker 以 LXC 為基礎」、「同一個映像檔可以跨所有平台」和「幾乎不消耗額外資源」的說法。

參考資料：

1. [Docker 官方文件：Docker overview](https://docs.docker.com/get-started/docker-overview/)
2. [Docker 官方文件：What is a container?](https://docs.docker.com/get-started/docker-concepts/the-basics/what-is-a-container/)
3. [《Docker：從入門到實踐》正體中文版](https://philipzheng.gitbook.io/docker_practice/)
4. [Hahow 課程：Docker 部署入門完全指南](https://hahow.in/courses/5df27f1fa5ee510022a08500/discussions)

第 3、4 項是原文列的來源，文中的示意圖沿用原文。
