# ⚡ Bloom Filter High-Speed Email Lookup Simulator

A full-stack demonstration project built with **Java 22, Spring Boot 3, MySQL 8, React, Material UI, and Recharts**.

This application demonstrates how a custom in-memory **Bloom Filter** dramatically accelerates search performance in large databases by serving as an ultra-fast probabilistic guard that bypasses expensive disk I/O when looking up nonexistent records.

---

## 🚀 Key Features

- **Custom Bloom Filter from Scratch**: Implemented using pure Java `java.util.BitSet` and 128-bit **MurmurHash3** (Kirsch-Mitzenmacher double-hashing technique `h_i(x) = (h1 + i * h2) % m`). No third-party filter libraries.
- **Search Strategy Comparison**:
  - **Normal Search**: Direct MySQL existence query (`existsByEmail`), always executing 1 database call.
  - **Bloom Search**: In-memory BitSet check first. Negative answers return immediately (**0 database calls**); positive answers verify with MySQL (**1 database call**).
- **High-Volume Benchmark Engine**: Run 500 to 50,000 queries with adjustable existing-to-unseen ratios (e.g. 20% existing, 80% random unseen) and observe **80%–98% database query reduction and speedup**.
- **Interactive Visual Dashboard**:
  - Top 6 live KPI cards (Dataset size, Bloom bit size, Hash count, False positive rate, Memory usage, Queries saved).
  - Bit array occupancy progress bar with real-time density tracking.
  - Recharts visual graphs (Execution time bar chart, Database calls comparison, Query distribution pie chart, Speedup gauge).
  - High-volume dataset generator (Presets: 1K, 10K, 50K, 100K, 500K, 1M).
  - CSV report exporter for benchmark results.
  - Dark / Light mode toggle.

---

## 🏛️ Architecture Overview

```mermaid
flowchart TD
    subgraph Frontend["React (Vite) + Material UI + Recharts"]
        UI["Dashboard & Lookup Simulator"]
        BM["Benchmark Controller"]
        Charts["Performance Charts"]
    end

    subgraph Backend["Spring Boot 3 (Java 22)"]
        Ctrl["REST Controllers"]
        SearchSvc["SearchService"]
        BF["BloomFilter (BitSet + MurmurHash3)"]
        JPA["Spring Data JPA / JDBC"]
    end

    subgraph Database["MySQL 8"]
        DB[(emails table)]
    end

    UI -->|POST /search/bloom| Ctrl
    BM -->|POST /benchmark| Ctrl
    Ctrl --> SearchSvc
    SearchSvc -->|1. Test bits| BF
    BF -->|Bit missing: Negative| SearchSvc
    BF -->|All bits 1: Probable| JPA
    JPA -->|2. Verify in DB| DB
```

---

## ⚙️ Tech Stack

### Backend
- **Java**: 22
- **Framework**: Spring Boot 3.3.4
- **Persistence**: Spring Data JPA, Hibernate, HikariCP, Spring JDBC
- **Database**: MySQL 8.x
- **Hashing**: MurmurHash3 128-bit (x64) implemented from scratch
- **Bit Array**: `java.util.BitSet` with thread-safe `ReentrantReadWriteLock`

### Frontend
- **Framework**: React 18 + Vite
- **UI Library**: Material UI (MUI v5) + Emotion
- **Charts**: Recharts
- **HTTP Client**: Axios
- **Typography**: Google Fonts (*Plus Jakarta Sans*, *JetBrains Mono*)

---

## 📋 Prerequisites

1. **Java JDK 22** or higher installed (`java -version`).
2. **Apache Maven 3.9+** installed (`mvn -version`).
3. **Node.js 18+** and **npm** installed (`node -v`).
4. **MySQL 8.0+** running locally on port `3306`.

---

## 🛠️ Step-by-Step Setup

### Step 1: Database Setup (MySQL 8)

Run the SQL script located at `database/schema.sql` or execute:

```sql
CREATE DATABASE IF NOT EXISTS `bloom_filter_demo`
    DEFAULT CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE `bloom_filter_demo`;

CREATE TABLE IF NOT EXISTS `emails` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `email` VARCHAR(255) NOT NULL,
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
```

---

### Step 2: Configure Backend (`application.properties`)

Edit `backend/src/main/resources/application.properties` to match your MySQL credentials:

```properties
spring.datasource.url=jdbc:mysql://localhost:3306/bloom_filter_demo?createDatabaseIfNotExist=true&useUnicode=true&characterEncoding=utf8&useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC&rewriteBatchedStatements=true
spring.datasource.username=root
spring.datasource.password=root

# Bloom Filter Sizing (10,000,000 bits = ~1.19 MB memory, optimal for 1M records)
bloom.filter.bit-size=10000000
bloom.filter.hash-functions=7
```

---

### Step 3: Run the Backend

Open a terminal in `d:/bloom-filter demo/backend`:

```bash
cd backend
mvn spring-boot:run
```

The Spring Boot backend will start on **`http://localhost:8080`**.

On startup, it will:
1. Scan the `emails` table in MySQL.
2. Populate the in-memory Bloom Filter.
3. Measure and log initialization time and memory stats.

---

### Step 4: Run the Frontend

Open a new terminal in `d:/bloom-filter demo/frontend`:

```bash
cd frontend
npm install
npm run dev
```

The React dashboard will be accessible at: **`http://localhost:5173`**

---

## 📡 REST API Reference

### 1. Normal Search
**`POST /search/normal`**

Directly queries MySQL.

**Request:**
```json
{
  "email": "alex.smith42@gmail.com"
}
```

**Response:**
```json
{
  "exists": true,
  "executionTime": 14.21,
  "databaseCalls": 1
}
```

---

### 2. Bloom Filter Search
**`POST /search/bloom`**

Checks in-memory Bloom Filter first. Only queries MySQL if Bloom returns positive.

**Request:**
```json
{
  "email": "alex.smith42@gmail.com"
}
```

**Response (When Item is Not Present — Bypassed DB):**
```json
{
  "exists": false,
  "bloomResult": "Definitely Not Present",
  "falsePositive": false,
  "executionTime": 0.04,
  "databaseCalls": 0
}
```

**Response (When Item is Present — Verified with DB):**
```json
{
  "exists": true,
  "bloomResult": "Probably Present",
  "falsePositive": false,
  "executionTime": 11.52,
  "databaseCalls": 1
}
```

---

### 3. Run Benchmark
**`POST /benchmark`**

Simulates thousands of lookups with a mixture of existing and non-existing emails.

**Request:**
```json
{
  "iterations": 10000,
  "existingRatio": 20
}
```

**Response:**
```json
{
  "iterations": 10000,
  "existingRatio": 20,
  "datasetSize": 50000,
  "memoryUsage": "1.19 MB",
  "normal": {
    "avgMicroseconds": 1240.5,
    "avgMilliseconds": 1.24,
    "totalMs": 12405.0,
    "dbCalls": 10000,
    "foundCount": 2000,
    "notFoundCount": 8000
  },
  "bloom": {
    "avgMicroseconds": 268.1,
    "avgMilliseconds": 0.27,
    "totalMs": 2681.0,
    "dbCalls": 2048,
    "bloomHits": 2048,
    "bloomMisses": 7952,
    "falsePositives": 48,
    "falsePositiveRate": 0.48,
    "avoidedQueries": 7952,
    "speedImprovement": 78.39
  }
}
```

---

### 4. Dataset Management APIs

| Endpoint | Method | Description |
|---|---|---|
| `/api/dataset/generate?count=10000` | `POST` | Generates & batch inserts unique emails (1K to 1M) |
| `/api/dataset/clear` | `POST` | Truncates MySQL table and resets Bloom filter |
| `/api/dataset/stats` | `GET` | Returns current total email count in MySQL |
| `/api/dataset/sample?limit=10` | `GET` | Returns sample emails from MySQL for quick testing |
| `/api/bloom/stats` | `GET` | Returns detailed Bloom filter metrics & bit density |
| `/api/bloom/reload` | `POST` | Re-scans MySQL and synchronizes Bloom filter |
| `/api/bloom/reset` | `POST` | Clears Bloom filter bit array |

---

## 🔬 Bloom Filter Mathematical Properties

1. **Optimal Number of Hash Functions**:
   $$k = \frac{m}{n} \ln 2 \approx 0.693 \times \frac{m}{n}$$
   For $m/n = 10$ bits per element, optimal $k \approx 7$.

2. **False Positive Probability (FPP)**:
   $$P_{fp} = \left(1 - e^{-k \cdot n / m}\right)^k$$
   With $m/n = 10$ and $k = 7$, the theoretical false positive probability is **~0.819% (< 1%)**.

3. **Double Hashing (Kirsch-Mitzenmacher)**:
   Instead of computing $k$ separate hashes, we compute two 64-bit hashes $(h_1, h_2)$ from a single 128-bit MurmurHash3 pass and derive:
   $$g_i(x) = (h_1 + i \cdot h_2) \pmod m \quad \text{for } i \in [0, k-1]$$
   This provides asymptotically identical performance to $k$ independent hash functions with $O(1)$ computation.

---

## 📁 Project Directory Structure

```
d:/bloom-filter demo/
├── backend/
│   ├── pom.xml
│   └── src/main/
│       ├── java/com/demo/bloomfilter/
│       │   ├── BloomFilterDemoApplication.java
│       │   ├── config/
│       │   │   ├── BloomFilterConfig.java
│       │   │   ├── StartupInitializer.java
│       │   │   └── WebConfig.java
│       │   ├── controller/
│       │   │   ├── BenchmarkController.java
│       │   │   ├── BloomFilterController.java
│       │   │   ├── DatasetController.java
│       │   │   └── SearchController.java
│       │   ├── core/
│       │   │   ├── BloomFilter.java
│       │   │   ├── BloomFilterStats.java
│       │   │   └── MurmurHash3.java
│       │   ├── dto/
│       │   │   ├── BenchmarkRequest.java
│       │   │   ├── BenchmarkResponse.java
│       │   │   ├── BloomFilterStatsResponse.java
│       │   │   ├── BloomSearchResponse.java
│       │   │   ├── DatasetResponse.java
│       │   │   ├── NormalSearchResponse.java
│       │   │   └── SearchRequest.java
│       │   ├── entity/
│       │   │   └── Email.java
│       │   ├── exception/
│       │   │   └── GlobalExceptionHandler.java
│       │   ├── repository/
│       │   │   └── EmailRepository.java
│       │   ├── service/
│       │   │   ├── BloomFilterService.java
│       │   │   ├── DatasetService.java
│       │   │   └── SearchService.java
│       │   └── util/
│       │       └── EmailGenerator.java
│       └── resources/
│           └── application.properties
├── database/
│   └── schema.sql
├── frontend/
│   ├── package.json
│   ├── vite.config.js
│   ├── index.html
│   └── src/
│       ├── main.jsx
│       ├── App.jsx
│       ├── index.css
│       ├── theme.js
│       ├── services/
│       │   └── api.js
│       └── components/
│           ├── Header.jsx
│           ├── StatsCards.jsx
│           ├── BloomVisualizer.jsx
│           ├── SearchPanel.jsx
│           ├── BenchmarkPanel.jsx
│           ├── ChartsPanel.jsx
│           ├── DatasetGenerator.jsx
│           └── BenchmarkExport.jsx
├── postman/
│   └── bloom-filter-demo.postman_collection.json
└── README.md
```
