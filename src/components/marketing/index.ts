// Tudo que a página (e outros módulos) precisam, em um só lugar
export { useMarketingPosts } from "../../hooks/useMarketingPosts";
export { marketingService } from "../../services/marketing.service";
export type {
  MarketingPost,
  MarketingStatus,
  CreateMarketingPostDTO,
} from "./types";
