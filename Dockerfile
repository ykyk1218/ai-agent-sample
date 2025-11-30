# ベースイメージ
FROM node:22-alpine

# 作業ディレクトリを設定
WORKDIR /app

# package.json と package-lock.json をコピー
COPY package*.json ./

# 依存関係をインストール
RUN npm install

# ソースコードをコピー（開発時はボリュームマウントで上書き）
COPY . .

# デフォルトは開発モードで起動
CMD ["npm", "run", "dev"]
