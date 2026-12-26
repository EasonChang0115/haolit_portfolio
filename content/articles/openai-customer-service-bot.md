---
title: 來用 OpenAI 打造企業的客服聊天機器人
date: 2024-01-30
updated: 2026-12-26
topic: AI
tags:
  - OpenAI
  - python
summary: 做一個只根據 PDF 內容回答的客服機器人。用現在的 OpenAI Responses API 加 file search 做一版，再用 LangChain 自己接一版檢索流程，順便說明舊寫法哪些已經不能用。
keyPoints:
  - "讓機器人根據公司文件回答的做法是先檢索相關段落，再把段落交給模型作答。"
  - "OpenAI 的 file search 會代管切段、向量化和檢索，需要自己控制細節時再自己接。"
  - "中文文件用 TokenTextSplitter 切段可能把一個字切成亂碼，要改用以字元和標點切割的方式。"
faq:
  - q: "要讓模型認識公司文件，需要微調嗎？"
    a: "回答文件內容通常用檢索就夠了，而且 OpenAI 在 2026 年 12 月已經停止讓人自助建立新的微調工作。"
  - q: "只靠提示詞能保證機器人不亂回答嗎？"
    a: "不能保證，提示詞只能降低機率，上線前要用實際問題和刻意刁難的問題測試。"
  - q: "透過 API 上傳的資料會被拿去訓練嗎？"
    a: "OpenAI 的文件說明 API 資料預設不會用於訓練模型，但仍有保存期限，公司資料上傳前要先確認規定。"
legacyPath: /blogs/frontEnd/2024/20240130_1.html
---

最近公司在研究怎麼利用開源的 LLM 開發企業內部系統（這是 2024 年寫的時候），但很多開源 LLM 都不如 OpenAI 的東西強大。原本兩週都在研究怎麼把開源模型導到本地端，避免公司資料上傳到 OpenAI，可是蠻多開源模型的功能沒那麼健全，索性還是先研究 OpenAI 搭配 LangChain 的做法，理解整個語言模型的應用。

目標很單純：丟一份 PDF 進去，做一個只回答 PDF 內容的客服機器人。

## 先補觀念

- **RAG**：先從文件裡找出跟問題相關的段落，再把段落和問題一起交給模型回答。
- **Embedding**：把文字轉成一串數字，意思相近的文字數字也相近。
- **向量資料庫**：存這些數字、能找出「最像的幾段」的資料庫。
- **LangChain**：把模型、文件、資料庫接起來的開發工具。
- **Hugging Face**：分享模型和資料集的社群平台，可以想成 AI 工程師的 npm。

## API key

到 [API keys 頁面](https://platform.openai.com/api-keys)建立一把，建立當下就要複製，之後看不到完整內容。用不了的話多半是還沒設定付款方式。

key 放環境變數，不要寫進程式碼，更不要 commit。模型名稱也放環境變數，因為換得很快，現在有哪些看[模型列表](https://developers.openai.com/api/docs/models)，費用看[價格頁](https://developers.openai.com/api/docs/pricing)。

```bash
export OPENAI_API_KEY="你的 key"
export OPENAI_MODEL="模型名稱"
```

## 做法一：Responses API 加 file search

切段、embedding、向量資料庫都交給 OpenAI。裝套件：

```bash
pip install openai
```

`bot.py`：

```python
import os

from openai import OpenAI

client = OpenAI()  # 從環境變數 OPENAI_API_KEY 讀金鑰
MODEL = os.environ["OPENAI_MODEL"]

INSTRUCTIONS = """你是社會住宅小幫手，用專業的語氣回答問題。
只根據檔案裡查到的內容回答。
查不到，或問題跟社會住宅無關時，回答「很抱歉，無法回答你的問題」。"""


def build_store(path):
    store = client.vector_stores.create(name="social-housing")
    with open(path, "rb") as file:
        result = client.vector_stores.files.upload_and_poll(
            vector_store_id=store.id, file=file
        )
    if result.status != "completed":
        raise RuntimeError(f"檔案索引失敗：{result.last_error}")
    return store.id


def main():
    store_id = build_store("qa.pdf")
    previous_id = None

    while query := input("\nQ: "):
        response = client.responses.create(
            model=MODEL,
            instructions=INSTRUCTIONS,
            input=query,
            previous_response_id=previous_id,
            tools=[{"type": "file_search", "vector_store_ids": [store_id]}],
        )
        previous_id = response.id
        print("A:", response.output_text)


if __name__ == "__main__":
    main()
```

PDF 放在旁邊叫 `qa.pdf`，跑 `python bot.py`，直接按 Enter 結束。我當時的範例文件是桃園市政府的社會住宅申請須知，原本的下載連結已經失效，拿你手上任何一份 FAQ 文件都可以。

幾個地方：

- `instructions` 就是系統提示，用來把回答限制在文件範圍。它只對帶著它的那次請求有效，所以每次都要傳。
- `previous_response_id` 把對話串起來，不用自己存歷史；前面的輸入 token 一樣會計費。
- 上傳的檔案和 vector store 會一直留著，不用了記得刪掉。

## 做法二：自己接檢索流程

想控制怎麼切段、用哪個向量資料庫，或之後換成別的模型，就自己接。

```bash
pip install langchain-openai langchain-text-splitters pypdf numpy
export OPENAI_EMBEDDING_MODEL="embedding 模型名稱"
```

`rag.py`：

```python
import os
import unicodedata

from langchain_core.documents import Document
from langchain_core.vectorstores import InMemoryVectorStore
from langchain_openai import ChatOpenAI, OpenAIEmbeddings
from langchain_text_splitters import RecursiveCharacterTextSplitter
from pypdf import PdfReader

llm = ChatOpenAI(model=os.environ["OPENAI_MODEL"])
embeddings = OpenAIEmbeddings(model=os.environ["OPENAI_EMBEDDING_MODEL"])


def load_and_split(path):
    # NFKC 把抽出來的相容字（例如部首版的「人」）換回一般的字，全形逗號也會變半形
    pages = [
        Document(
            page_content=unicodedata.normalize("NFKC", page.extract_text()),
            metadata={"page": number},
        )
        for number, page in enumerate(PdfReader(path).pages, start=1)
    ]
    splitter = RecursiveCharacterTextSplitter(
        chunk_size=300,
        chunk_overlap=60,
        separators=["\n\n", "\n", "。", ",", ""],
        keep_separator="end",
    )
    return splitter.split_documents(pages)


def standalone_question(history, question):
    """追問常常沒頭沒尾，先改寫成看得懂的完整問題再去搜。"""
    if not history:
        return question
    return llm.invoke(
        [
            ("system", "根據對話紀錄，把最後的問題改寫成不需要上下文也看得懂的問題，只輸出問題。"),
            *history,
            ("human", question),
        ]
    ).text


def main():
    store = InMemoryVectorStore(embeddings)
    store.add_documents(load_and_split("qa.pdf"))
    history = []

    while query := input("\nQ: "):
        docs = store.similarity_search(standalone_question(history, query), k=4)
        context = "\n---\n".join(doc.page_content for doc in docs)
        answer = llm.invoke(
            [
                (
                    "system",
                    "你是社會住宅小幫手。只根據下面的內容回答，"
                    "找不到答案就說「很抱歉，無法回答你的問題」。\n\n" + context,
                ),
                *history,
                ("human", query),
            ]
        ).text
        history += [("human", query), ("ai", answer)]
        print("A:", answer)
        print("出處頁碼：", sorted({doc.metadata["page"] for doc in docs}))


if __name__ == "__main__":
    main()
```

`InMemoryVectorStore` 存在記憶體，程式結束就沒了，要留下來再換成其他[向量資料庫](https://docs.langchain.com/oss/python/integrations/vectorstores)。要換成本地的開源模型，換掉 `llm` 和 `embeddings` 兩個物件就好，其他不用動。

### 中文切段的坑

舊版我用 `TokenTextSplitter`。中文一個字可能拆成好幾個 token，照 token 數硬切，邊界上的字會變成亂碼 `\ufffd`。拿一份中文測試 PDF 跑 `chunk_size=300`，10 段裡有 9 段出現亂碼。上面改成 `RecursiveCharacterTextSplitter`，優先在換行和標點切。

## 舊寫法

網路上（包括我舊版這篇）很多教學是 `ConversationalRetrievalChain` 加 `ConversationBufferMemory`，在 LangChain 1.x 已經不是主要寫法，匯入路徑也改了。OpenAI 這邊的 Assistants API 也在 2026 年 8 月下線，看到用它的範例可以直接跳過。

## 上線前

- 拿實際的客服問題測，也要故意問文件外的東西，看它會不會硬掰。
- 回答附上出處（做法二印出頁碼），使用者才能查證。
- OpenAI 說明 API 資料[預設不會用於訓練](https://developers.openai.com/api/docs/guides/your-data)，但濫用監控紀錄預設最多保存 30 天。內部資料能不能上傳，要看公司規定。

用聊天的方式讓使用者快速查到需要的資料，LLM 出現加上 LangChain 這類工具，真的是開發者的福音。之後可以再用 FastAPI 包成服務。當時公司的目標是把 LLM、Embeddings 都換成開源模型。
