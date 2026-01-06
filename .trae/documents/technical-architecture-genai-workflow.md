## 1. Architecture design

```mermaid
graph TD
    A[User Browser] --> B[React Frontend]
    B --> C[API Gateway]
    C --> D[Node.js Backend]
    D --> E[LangChain Engine]
    D --> F[OpenAI API]
    D --> G[Pinecone Vector DB]
    D --> H[Redis Cache]
    D --> I[PostgreSQL]
    
    subgraph "Frontend Layer"
        B
    end
    
    subgraph "API Layer"
        C
    end
    
    subgraph "Backend Services"
        D
        E
        H
    end
    
    subgraph "AI/ML Services"
        F
        G
    end
    
    subgraph "Data Layer"
        I
    end
    
    subgraph "Infrastructure"
        J[Docker Containers]
        K[AWS ECS]
        L[AWS Lambda]
        M[AWS ALB]
    end
```

## 2. Technology Description

- **Frontend**: React@18 + TypeScript + TailwindCSS@3 + Vite
- **State Management**: Redux Toolkit + RTK Query
- **UI Components**: HeadlessUI + Heroicons
- **Charts**: Recharts + D3.js for custom visualizations
- **Initialization Tool**: vite-init
- **Backend**: Node.js@20 + Express@4 + TypeScript
- **AI Framework**: LangChain@0.1 + OpenAI SDK
- **Vector Database**: Pinecone with 1536-dimensional embeddings
- **Cache**: Redis@7 for session management and query caching
- **Database**: PostgreSQL@15 for metadata and user data
- **Message Queue**: Bull Queue with Redis
- **Deployment**: Docker + AWS ECS Fargate + Lambda@Edge

## 3. Route definitions

| Route | Purpose |
|-------|---------|
| / | Dashboard - Main analytics overview |
| /workflows | Workflow library and management |
| /workflows/builder | Visual workflow builder interface |
| /workflows/:id | Individual workflow editor |
| /analytics | Performance analytics and insights |
| /api-keys | API key management interface |
| /settings | User and team settings |
| /auth/login | Authentication page |
| /auth/register | Registration page |
| /docs | API documentation |

## 4. API definitions

### 4.1 Authentication APIs

```
POST /api/auth/login
```

Request:
| Param Name | Param Type | isRequired | Description |
|------------|-------------|-------------|-------------|
| email | string | true | User email address |
| password | string | true | User password |

Response:
| Param Name | Param Type | Description |
|------------|-------------|-------------|
| token | string | JWT access token |
| refresh_token | string | JWT refresh token |
| user | object | User profile data |

### 4.2 Workflow APIs

```
POST /api/workflows
```

Request:
| Param Name | Param Type | isRequired | Description |
|------------|-------------|-------------|-------------|
| name | string | true | Workflow name |
| description | string | false | Workflow description |
| nodes | array | true | Array of workflow nodes |
| edges | array | true | Array of node connections |
| config | object | true | Workflow configuration |

Response:
| Param Name | Param Type | Description |
|------------|-------------|-------------|
| id | string | Unique workflow identifier |
| status | string | Workflow status (draft/active) |
| created_at | timestamp | Creation timestamp |

### 4.3 Execution APIs

```
POST /api/workflows/:id/execute
```

Request:
| Param Name | Param Type | isRequired | Description |
|------------|-------------|-------------|-------------|
| inputs | object | true | Input parameters |
| metadata | object | false | Execution metadata |

Response:
| Param Name | Param Type | Description |
|------------|-------------|-------------|
| execution_id | string | Unique execution identifier |
| status | string | Execution status |
| outputs | object | Workflow outputs |
| metrics | object | Performance metrics |

### 4.4 Analytics APIs

```
GET /api/analytics/metrics
```

Query Parameters:
| Param Name | Param Type | isRequired | Description |
|------------|-------------|-------------|-------------|
| start_date | string | true | Start date (ISO 8601) |
| end_date | string | true | End date (ISO 8601) |
| workflow_id | string | false | Filter by workflow |
| group_by | string | false | Grouping parameter |

Response:
| Param Name | Param Type | Description |
|------------|-------------|-------------|
| queries | number | Total query count |
| avg_response_time | number | Average response time (ms) |
| success_rate | number | Success percentage |
| top_workflows | array | Most used workflows |

## 5. Server architecture diagram

```mermaid
graph TD
    A[Client Request] --> B[API Gateway]
    B --> C[Auth Middleware]
    C --> D[Rate Limiter]
    D --> E[Controller Layer]
    E --> F[Service Layer]
    F --> G[Repository Layer]
    G --> H[(PostgreSQL)]
    F --> I[LangChain Engine]
    F --> J[Cache Service]
    J --> K[(Redis)]
    I --> L[OpenAI API]
    I --> M[Pinecone DB]
    
    subgraph "Request Pipeline"
        B
        C
        D
    end
    
    subgraph "Business Logic"
        E
        F
    end
    
    subgraph "Data Access"
        G
        H
        K
    end
    
    subgraph "AI Services"
        I
        L
        M
    end
```

## 6. Data model

### 6.1 Data model definition

```mermaid
erDiagram
    USER ||--o{ WORKFLOW : creates
    USER ||--o{ API_KEY : generates
    WORKFLOW ||--o{ EXECUTION : has
    WORKFLOW ||--o{ NODE : contains
    NODE ||--o{ EDGE : connects
    EXECUTION ||--o{ METRIC : generates
    
    USER {
        uuid id PK
        string email UK
        string password_hash
        string name
        string role
        json preferences
        timestamp created_at
        timestamp updated_at
    }
    
    WORKFLOW {
        uuid id PK
        uuid user_id FK
        string name
        text description
        json config
        string status
        boolean is_public
        timestamp created_at
        timestamp updated_at
    }
    
    NODE {
        uuid id PK
        uuid workflow_id FK
        string node_type
        string node_name
        json configuration
        position_x integer
        position_y integer
        timestamp created_at
    }
    
    EDGE {
        uuid id PK
        uuid workflow_id FK
        uuid source_node_id FK
        uuid target_node_id FK
        string source_handle
        string target_handle
        json condition
    }
    
    EXECUTION {
        uuid id PK
        uuid workflow_id FK
        uuid api_key_id FK
        json inputs
        json outputs
        string status
        integer duration_ms
        timestamp started_at
        timestamp completed_at
    }
    
    METRIC {
        uuid id PK
        uuid execution_id FK
        string metric_type
        float value
        json metadata
        timestamp recorded_at
    }
    
    API_KEY {
        uuid id PK
        uuid user_id FK
        string key_hash UK
        string name
        json permissions
        integer usage_count
        integer rate_limit
        timestamp expires_at
        timestamp created_at
    }
```

### 6.2 Data Definition Language

**Users Table**
```sql
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    name VARCHAR(100) NOT NULL,
    role VARCHAR(20) DEFAULT 'developer' CHECK (role IN ('developer', 'admin', 'enterprise')),
    preferences JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
```

**Workflows Table**
```sql
CREATE TABLE workflows (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    config JSONB DEFAULT '{}',
    status VARCHAR(20) DEFAULT 'draft' CHECK (status IN ('draft', 'active', 'archived')),
    is_public BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_workflows_user_id ON workflows(user_id);
CREATE INDEX idx_workflows_status ON workflows(status);
CREATE INDEX idx_workflows_created_at ON workflows(created_at DESC);
```

**Nodes Table**
```sql
CREATE TABLE nodes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workflow_id UUID NOT NULL REFERENCES workflows(id) ON DELETE CASCADE,
    node_type VARCHAR(50) NOT NULL,
    node_name VARCHAR(255) NOT NULL,
    configuration JSONB DEFAULT '{}',
    position_x INTEGER DEFAULT 0,
    position_y INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_nodes_workflow_id ON nodes(workflow_id);
CREATE INDEX idx_nodes_type ON nodes(node_type);
```

**Executions Table**
```sql
CREATE TABLE executions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workflow_id UUID NOT NULL REFERENCES workflows(id) ON DELETE CASCADE,
    api_key_id UUID REFERENCES api_keys(id),
    inputs JSONB DEFAULT '{}',
    outputs JSONB DEFAULT '{}',
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'running', 'completed', 'failed')),
    duration_ms INTEGER,
    started_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    completed_at TIMESTAMP WITH TIME ZONE
);

CREATE INDEX idx_executions_workflow_id ON executions(workflow_id);
CREATE INDEX idx_executions_status ON executions(status);
CREATE INDEX idx_executions_started_at ON executions(started_at DESC);
```

**API Keys Table**
```sql
CREATE TABLE api_keys (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    key_hash VARCHAR(255) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    permissions JSONB DEFAULT '{}',
    usage_count INTEGER DEFAULT 0,
    rate_limit INTEGER DEFAULT 1000,
    expires_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_api_keys_user_id ON api_keys(user_id);
CREATE INDEX idx_api_keys_key_hash ON api_keys(key_hash);
```

**Initial Data Setup**
```sql
-- Grant permissions for Supabase
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT SELECT ON ALL TABLES IN SCHEMA public TO anon;

-- Insert sample workflow template
INSERT INTO workflows (user_id, name, description, config, status, is_public) 
VALUES (
    (SELECT id FROM users LIMIT 1),
    'RAG Pipeline Template',
    'A complete RAG workflow with vector search and LLM integration',
    '{"type": "rag", "nodes": ["document_loader", "vector_store", "retriever", "llm"]}',
    'active',
    true
);
```