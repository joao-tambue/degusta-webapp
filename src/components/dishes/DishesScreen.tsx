"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import * as Tabs from "@radix-ui/react-tabs";
import type { Product } from "@/components/products/types/product";
import {
  CategoryPicture,
  CategoryRow,
  categoryTone,
  DataTable,
  DishPhoto,
  DishRow,
  dishTone,
  FilterMenu,
  formatCount,
  formatPrice,
  MobileRow,
  NoAccess,
  Pager,
  PanelButton,
  PanelHeader,
  RemoveWindow,
  SearchField,
  Segment,
  Segments,
  StateMessage,
  TablePlaceholder,
  ToneCircle,
} from "@/components/painel";
import { DISHES_HREF, MORE_HREF } from "@/data/side-bar-data";
import { useDishCategories, useDishes } from "@/hooks/useDishes";
import { useIsDesktop } from "@/hooks/useIsDesktop";
import { useTask } from "@/hooks/useTask";
import { useViewParam } from "@/hooks/useViewParam";
import { useWindow } from "@/hooks/useWindow";
import type { Category } from "@/services/categories.service";
import { exportService } from "@/services/export.service";
import { useAuthStore } from "@/store/useAuthStore";
import {
  categoryName,
  knowsCategories,
  matchesDish,
  stockWarning,
} from "@/utils/dishes";
import { can } from "@/utils/permissions/rbac";
import { CategoryWindow } from "./CategoryWindow";
import { NewDishDrawer } from "./NewDishDrawer";

const PAGE_SIZE = 7;
const MOBILE_PAGE_SIZE = 30;

type Removal =
  { kind: "dish"; item: Product } | { kind: "category"; item: Category };

const categoriesText = (count: number) =>
  `${count} ${count === 1 ? "categoria" : "categorias"}`;

export function DishesScreen() {
  const allowed = useAuthStore((state) =>
    can(state.user?.role ?? null, "PRODUCTS"),
  );
  return allowed ? (
    <Dishes />
  ) : (
    <NoAccess title="Pratos" area="aos pratos" back={MORE_HREF} />
  );
}

function Dishes() {
  const router = useRouter();
  const desktop = useIsDesktop();
  const [view, setView] = useViewParam("categorias", "categories", "dishes");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [page, setPage] = useState(0);
  const [visible, setVisible] = useState(MOBILE_PAGE_SIZE);
  const drawer = useWindow();
  const categoryWindow = useWindow<Category>();
  const removal = useWindow<Removal>();
  const exporting = useTask();

  const dishes = useDishes();
  const dishCategories = useDishCategories();
  const { categories } = dishCategories;

  const onDishes = view === "dishes";
  const source = onDishes ? dishes : dishCategories;
  const withCategories = knowsCategories(dishes.dishes);
  const matching = dishes.dishes.filter(
    (dish) =>
      matchesDish(dish, search, categories) &&
      (!category || String(dish.category) === category),
  );
  const lastPage = Math.max(0, Math.ceil(matching.length / PAGE_SIZE) - 1);
  const currentPage = Math.min(page, lastPage);

  const changeSearch = (value: string) => {
    setSearch(value);
    setPage(0);
    setVisible(MOBILE_PAGE_SIZE);
  };
  const clear = () => {
    changeSearch("");
    setCategory("");
  };
  const openDish = ({ id }: Product) => router.push(`${DISHES_HREF}/${id}`);
  const openNew = () => (onDishes ? drawer.show() : categoryWindow.show());
  const dishCount = ({ id }: Category) =>
    withCategories
      ? dishes.dishes.filter((dish) => dish.category === id).length
      : undefined;

  const removedId = removal.item?.item.id ?? 0;

  const ready = !dishes.loading && !dishCategories.loading;
  const subtitle =
    ready && !dishes.failed && !dishCategories.failed
      ? `${formatCount(dishes.dishes.length, "prato")} em ${categoriesText(categories.length)}`
      : undefined;

  const searchField = (
    <SearchField
      label="Procurar pratos"
      value={search}
      onChange={changeSearch}
      className={desktop ? undefined : "h-[60px] w-full"}
    >
      {withCategories && categories.length > 0 && (
        <FilterMenu
          label="Filtrar por categoria"
          value={category}
          onChange={(value) => {
            setCategory(value);
            setPage(0);
          }}
          options={[
            { value: "", label: "Todas as categorias" },
            ...categories.map(({ id, name }) => ({
              value: String(id),
              label: name,
            })),
          ]}
        />
      )}
    </SearchField>
  );

  const newLabel = onDishes ? "Novo prato" : "Nova categoria";
  const newButton = (
    <PanelButton variant="dark" icon="adicionar" onClick={openNew}>
      {desktop ? newLabel : onDishes ? "Novo" : "Nova"}
    </PanelButton>
  );

  function renderDishes() {
    if (dishes.dishes.length === 0) {
      return (
        <StateMessage
          icon="produtos"
          tone="manga"
          title="Ainda não há pratos"
          text="Cria o primeiro e ele aparece logo na app."
          className="pt-6 lg:py-[98px]"
        >
          <PanelButton variant="dark" icon="adicionar" onClick={openNew}>
            Novo prato
          </PanelButton>
        </StateMessage>
      );
    }
    if (matching.length === 0) {
      return (
        <StateMessage
          icon="pesquisa"
          tone="mar"
          title={
            search.trim()
              ? `Nenhum prato com “${search.trim()}”`
              : "Nenhum prato nesta categoria"
          }
          text="Confirma se está bem escrito ou procura pela categoria."
          className="pt-6 lg:py-[98px]"
        >
          <PanelButton variant="outline" onClick={clear}>
            Limpar pesquisa
          </PanelButton>
        </StateMessage>
      );
    }
    if (!desktop) {
      return (
        <>
          <div className="overflow-hidden rounded-28 bg-fundo-superficie">
            {matching.slice(0, visible).map((dish) => (
              <MobileRow
                key={dish.id}
                title={dish.name}
                detail={[
                  categoryName(dish, categories),
                  `${dish.stock} em stock`,
                ]
                  .filter(Boolean)
                  .join(", ")}
                leading={
                  <ToneCircle size={44} tone={dishTone(dish, categories)}>
                    <DishPhoto src={dish.image} size={40} />
                  </ToneCircle>
                }
                tag={stockWarning(dish.stock)}
                value={formatPrice(dish.price)}
                onOpen={() => openDish(dish)}
                className="last:border-b-0"
              />
            ))}
          </div>
          {matching.length > visible && (
            <PanelButton
              variant="outline"
              className="self-center"
              onClick={() => setVisible((count) => count + MOBILE_PAGE_SIZE)}
            >
              Mostrar mais
            </PanelButton>
          )}
        </>
      );
    }
    return (
      <>
        <DataTable
          className="min-w-[1000px]"
          columns={[
            { label: "Prato", className: "min-w-0 flex-1" },
            ...(withCategories
              ? [{ label: "Categoria", className: "w-[130px]" }]
              : []),
            { label: "Stock", className: "w-[240px]" },
            { label: "Preço", className: "w-[110px] text-right" },
            { className: "w-[120px]" },
          ]}
        >
          {matching
            .slice(currentPage * PAGE_SIZE, (currentPage + 1) * PAGE_SIZE)
            .map((dish) => (
              <DishRow
                key={dish.id}
                name={dish.name}
                description={dish.description}
                category={
                  withCategories ? categoryName(dish, categories) : undefined
                }
                stock={dish.stock}
                stockWarning={stockWarning(dish.stock)?.text}
                price={dish.price}
                image={dish.image}
                tone={dishTone(dish, categories)}
                onEdit={() => openDish(dish)}
                onDelete={() => removal.show({ kind: "dish", item: dish })}
              />
            ))}
        </DataTable>
        <Pager
          page={currentPage}
          pageSize={PAGE_SIZE}
          total={matching.length}
          onPageChange={setPage}
        />
      </>
    );
  }

  function renderCategories() {
    if (categories.length === 0) {
      return (
        <StateMessage
          icon="produtos"
          tone="manga"
          title="Ainda não há categorias"
          text="Cria a primeira para arrumar os pratos na app."
          className="pt-6 lg:py-[98px]"
        >
          <PanelButton variant="dark" icon="adicionar" onClick={openNew}>
            Nova categoria
          </PanelButton>
        </StateMessage>
      );
    }
    if (!desktop) {
      return (
        <div className="overflow-hidden rounded-28 bg-fundo-superficie">
          {categories.map((item) => {
            const count = dishCount(item);
            return (
              <MobileRow
                key={item.id}
                title={item.name}
                detail={
                  count === undefined ? undefined : formatCount(count, "prato")
                }
                leading={
                  <ToneCircle size={44} tone={categoryTone(item)}>
                    <CategoryPicture name={item.name} size={38} />
                  </ToneCircle>
                }
                onOpen={() => categoryWindow.show(item)}
                className="last:border-b-0"
              />
            );
          })}
        </div>
      );
    }
    return (
      <DataTable
        className="min-w-[640px]"
        columns={[
          { label: "Categoria", className: "min-w-0 flex-1" },
          {
            label: withCategories ? "Pratos" : undefined,
            className: "w-[200px]",
          },
          { className: "w-[120px]" },
        ]}
      >
        {categories.map((item) => (
          <CategoryRow
            key={item.id}
            name={item.name}
            dishCount={dishCount(item)}
            tone={categoryTone(item)}
            onEdit={() => categoryWindow.show(item)}
            onDelete={() => removal.show({ kind: "category", item })}
          />
        ))}
      </DataTable>
    );
  }

  return (
    <Tabs.Root
      value={view}
      onValueChange={setView}
      className="flex min-w-0 flex-col gap-4 lg:gap-5"
    >
      <PanelHeader title="Pratos" subtitle={subtitle} back={MORE_HREF}>
        {desktop && onDishes && (
          <>
            {searchField}
            <PanelButton
              variant="outline"
              icon="exportar"
              disabled={exporting.busy}
              onClick={() =>
                void exporting.run(exportService.products, {
                  failed: "Não deu para exportar os pratos",
                })
              }
            >
              {exporting.busy ? "A exportar…" : "Exportar"}
            </PanelButton>
          </>
        )}
        {newButton}
      </PanelHeader>
      <Segments aria-label="Pratos e categorias">
        <Segment value="dishes">Pratos</Segment>
        <Segment value="categories">Categorias</Segment>
      </Segments>
      {!desktop && onDishes && searchField}

      <Tabs.Content
        value={view}
        tabIndex={-1}
        className="flex min-w-0 flex-col gap-4 outline-none lg:gap-5"
      >
        {source.loading ? (
          <div aria-busy>
            <TablePlaceholder rows={desktop ? 7 : 5} />
          </div>
        ) : source.failed ? (
          <StateMessage
            icon="produtos"
            title={
              onDishes
                ? "Não conseguimos carregar os pratos"
                : "Não conseguimos carregar as categorias"
            }
            text="Vê se tens internet e tenta outra vez."
            className="pt-6 lg:py-[98px]"
          >
            <PanelButton
              variant="dark"
              onClick={source.refresh}
              disabled={source.refreshing}
            >
              Tentar agora
            </PanelButton>
          </StateMessage>
        ) : onDishes ? (
          renderDishes()
        ) : (
          renderCategories()
        )}
      </Tabs.Content>

      <NewDishDrawer
        key={`prato-${drawer.key}`}
        open={drawer.open}
        onClose={drawer.close}
        categories={categories}
      />
      <CategoryWindow
        key={`categoria-${categoryWindow.key}`}
        open={categoryWindow.open}
        category={categoryWindow.item}
        onClose={categoryWindow.close}
        onRemove={(item) => {
          categoryWindow.close();
          removal.show({ kind: "category", item });
        }}
      />
      {removal.item && (
        <RemoveWindow
          open={removal.open}
          onClose={removal.close}
          name={removal.item.item.name}
          onRemove={
            removal.item.kind === "dish"
              ? () => dishes.remove(removedId)
              : () => dishCategories.remove(removedId)
          }
          {...(removal.item.kind === "dish"
            ? {
                noun: "prato",
                text: "Deixa de aparecer na app. Não dá para voltar atrás.",
                done: "Prato removido",
              }
            : {
                noun: "categoria",
                text: "Os pratos ficam sem categoria, mas continuam na app.",
                done: "Categoria removida",
              })}
        />
      )}
    </Tabs.Root>
  );
}
