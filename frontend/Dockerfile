FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
# Allow overriding the LM Studio URL at image build time
ARG VITE_LM_STUDIO_URL=http://host.docker.internal:1234
ENV VITE_LM_STUDIO_URL=${VITE_LM_STUDIO_URL}
RUN npm run build

FROM nginx:alpine AS runner
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
